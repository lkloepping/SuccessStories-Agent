import { z } from 'zod';

/**
 * Story list query parameters
 */
export const StoryFilterSchema = z.object({
  contributorName: z.string().optional(),
  team: z.string().optional(),
  tags: z.string().optional(), // Comma-separated
  searchTerm: z.string().optional(),
  fromDate: z.string().datetime().optional(),
  toDate: z.string().datetime().optional(),
  limit: z.string().transform(Number).pipe(z.number().positive()).optional(),
  offset: z.string().transform(Number).pipe(z.number().nonnegative()).optional()
});

export type StoryFilterQuery = z.infer<typeof StoryFilterSchema>;

/**
 * Story response DTO
 */
export interface StoryResponse {
  id: string;
  title: string;
  contributor: {
    name: string;
    email?: string;
    team?: string;
    role?: string;
  };
  problem: {
    summary: string;
    details: string;
  };
  solution: {
    summary: string;
    details: string;
  };
  barriers: {
    summary: string;
    details: string;
  };
  resolution: {
    summary: string;
    details: string;
  };
  metrics: Array<{
    type: string;
    description: string;
    value?: string;
    unit?: string;
  }>;
  takeaways: string[];
  tags: string[];
  createdAt: string;
  updatedAt: string;
}

/**
 * Story list response
 */
export interface StoryListResponse {
  stories: StoryResponse[];
  total: number;
  limit?: number;
  offset?: number;
}

/**
 * Story update request
 */
export const UpdateStoryRequestSchema = z.object({
  title: z.string().optional(),
  tags: z.array(z.string()).optional(),
  takeaways: z.array(z.string()).optional(),
  problem: z.object({
    summary: z.string(),
    details: z.string()
  }).optional(),
  solution: z.object({
    summary: z.string(),
    details: z.string()
  }).optional(),
  barriers: z.object({
    summary: z.string(),
    details: z.string()
  }).optional(),
  resolution: z.object({
    summary: z.string(),
    details: z.string()
  }).optional()
});

export type UpdateStoryRequest = z.infer<typeof UpdateStoryRequestSchema>;

/**
 * Export query parameters
 */
export const ExportQuerySchema = z.object({
  format: z.enum(['markdown', 'json', 'html', 'slack']).default('markdown'),
  includeMetadata: z.string().transform(v => v === 'true').optional()
});

export type ExportQuery = z.infer<typeof ExportQuerySchema>;

/**
 * Convert Story entity to StoryResponse DTO
 */
export function toStoryResponse(story: {
  id: string;
  title: string;
  contributor: { name: string; email?: string; team?: string; role?: string };
  problem: { summary: string; details: string };
  solution: { summary: string; details: string };
  barriers: { summary: string; details: string };
  resolution: { summary: string; details: string };
  metrics: Array<{ type: string; description: string; value?: string; unit?: string }>;
  takeaways: string[];
  tags: string[];
  createdAt: Date;
  updatedAt: Date;
}): StoryResponse {
  return {
    id: story.id,
    title: story.title,
    contributor: story.contributor,
    problem: story.problem,
    solution: story.solution,
    barriers: story.barriers,
    resolution: story.resolution,
    metrics: story.metrics,
    takeaways: story.takeaways,
    tags: story.tags,
    createdAt: story.createdAt.toISOString(),
    updatedAt: story.updatedAt.toISOString()
  };
}
