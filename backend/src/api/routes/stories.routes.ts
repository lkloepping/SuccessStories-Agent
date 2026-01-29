import { Router, Request, Response } from 'express';
import { ServiceContainer } from '../../infrastructure/container/ServiceContainer.js';
import { IStorageProvider, STORAGE_PROVIDER_TOKEN, StoryFilter } from '../../domain/interfaces/IStorageProvider.js';
import { IExportService, EXPORT_SERVICE_TOKEN, ExportFormat } from '../../domain/interfaces/IExportService.js';
import { asyncHandler } from '../middleware/errorHandler.js';
import { NotFoundError } from '../../shared/errors/AppError.js';
import {
  StoryFilterSchema,
  UpdateStoryRequestSchema,
  ExportQuerySchema,
  toStoryResponse,
  StoryListResponse
} from '../dto/StoryDTO.js';

/**
 * Create story routes
 */
export function createStoryRoutes(container: ServiceContainer): Router {
  const router = Router();
  const storageProvider = container.resolve<IStorageProvider>(STORAGE_PROVIDER_TOKEN);
  const exportService = container.resolve<IExportService>(EXPORT_SERVICE_TOKEN);

  /**
   * GET /api/stories
   * List all stories with optional filtering
   */
  router.get('/', asyncHandler(async (req: Request, res: Response) => {
    const query = StoryFilterSchema.parse(req.query);
    
    // Build filter
    const filter: StoryFilter = {};
    if (query.contributorName) filter.contributorName = query.contributorName;
    if (query.team) filter.team = query.team;
    if (query.tags) filter.tags = query.tags.split(',');
    if (query.searchTerm) filter.searchTerm = query.searchTerm;
    if (query.fromDate || query.toDate) {
      filter.dateRange = {
        from: query.fromDate ? new Date(query.fromDate) : undefined,
        to: query.toDate ? new Date(query.toDate) : undefined
      };
    }
    if (query.limit) filter.limit = query.limit;
    if (query.offset) filter.offset = query.offset;

    const stories = await storageProvider.listStories(filter);
    
    const response: StoryListResponse = {
      stories: stories.map(toStoryResponse),
      total: stories.length,
      limit: query.limit,
      offset: query.offset
    };

    res.json(response);
  }));

  /**
   * GET /api/stories/:id
   * Get a single story
   */
  router.get('/:id', asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;
    const story = await storageProvider.getStory(id);

    if (!story) {
      throw new NotFoundError('Story', id);
    }

    res.json(toStoryResponse(story));
  }));

  /**
   * PATCH /api/stories/:id
   * Update a story
   */
  router.patch('/:id', asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;
    const updates = UpdateStoryRequestSchema.parse(req.body);

    const story = await storageProvider.updateStory(id, updates);

    res.json(toStoryResponse(story));
  }));

  /**
   * DELETE /api/stories/:id
   * Delete a story
   */
  router.delete('/:id', asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;
    
    const story = await storageProvider.getStory(id);
    if (!story) {
      throw new NotFoundError('Story', id);
    }

    await storageProvider.deleteStory(id);

    res.status(204).send();
  }));

  /**
   * GET /api/stories/:id/export
   * Export a story in various formats
   */
  router.get('/:id/export', asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;
    const query = ExportQuerySchema.parse(req.query);

    const story = await storageProvider.getStory(id);
    if (!story) {
      throw new NotFoundError('Story', id);
    }

    const format = query.format as ExportFormat;
    const exported = exportService.export(story, format, {
      includeMetadata: query.includeMetadata
    });

    // Set appropriate content type
    switch (format) {
      case 'markdown':
        res.setHeader('Content-Type', 'text/markdown');
        res.setHeader('Content-Disposition', `attachment; filename="${story.id}.md"`);
        break;
      case 'json':
        res.setHeader('Content-Type', 'application/json');
        res.setHeader('Content-Disposition', `attachment; filename="${story.id}.json"`);
        break;
      case 'html':
        res.setHeader('Content-Type', 'text/html');
        break;
      case 'slack':
        res.setHeader('Content-Type', 'application/json');
        break;
    }

    if (typeof exported === 'string') {
      res.send(exported);
    } else {
      res.json(exported);
    }
  }));

  return router;
}
