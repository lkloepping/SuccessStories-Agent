import { Router, Request, Response } from 'express';
import { ServiceContainer } from '../../infrastructure/container/ServiceContainer.js';
import { IConversationService, CONVERSATION_SERVICE_TOKEN } from '../../domain/interfaces/IConversationService.js';
import { asyncHandler } from '../middleware/errorHandler.js';
import { NotFoundError } from '../../shared/errors/AppError.js';
import {
  StartSessionRequestSchema,
  SendMessageRequestSchema,
  CompleteSessionRequestSchema,
  RequestChangesSchema,
  StartSessionResponse,
  SendMessageResponse,
  GetSessionResponse
} from '../dto/ConversationDTO.js';

/**
 * Create conversation routes
 */
export function createConversationRoutes(container: ServiceContainer): Router {
  const router = Router();
  const conversationService = container.resolve<IConversationService>(CONVERSATION_SERVICE_TOKEN);

  /**
   * POST /api/conversations
   * Start a new interview session
   */
  router.post('/', asyncHandler(async (req: Request, res: Response) => {
    const body = StartSessionRequestSchema.parse(req.body);
    
    const { session, greeting } = await conversationService.startSession(
      body.contributor,
      body.options
    );

    const response: StartSessionResponse = {
      sessionId: session.id,
      greeting: {
        id: greeting.id,
        content: greeting.content,
        timestamp: greeting.timestamp.toISOString()
      },
      currentPhase: session.currentPhase,
      progress: conversationService.calculateProgress(session)
    };

    res.status(201).json(response);
  }));

  /**
   * GET /api/conversations/:id
   * Get session details
   */
  router.get('/:id', asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;
    const session = await conversationService.getSession(id);

    if (!session) {
      throw new NotFoundError('Session', id);
    }

    const response: GetSessionResponse = {
      id: session.id,
      contributor: session.contributor,
      currentPhase: session.currentPhase,
      progress: conversationService.calculateProgress(session),
      isActive: session.isActive,
      messages: session.messages.map(m => ({
        id: m.id,
        role: m.role,
        content: m.content,
        timestamp: m.timestamp.toISOString()
      })),
      extractedData: session.extractedData as Record<string, unknown>,
      createdAt: session.createdAt.toISOString(),
      updatedAt: session.updatedAt.toISOString()
    };

    res.json(response);
  }));

  /**
   * POST /api/conversations/:id/messages
   * Send a message in the conversation
   */
  router.post('/:id/messages', asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;
    const body = SendMessageRequestSchema.parse(req.body);

    const result = await conversationService.sendMessage(
      id,
      body.content,
      body.isVoiceTranscription
    );

    const response: SendMessageResponse = {
      message: {
        id: result.message.id,
        role: result.message.role,
        content: result.message.content,
        timestamp: result.message.timestamp.toISOString()
      },
      currentPhase: result.currentPhase,
      isComplete: result.isComplete,
      progress: result.progress,
      suggestedActions: result.suggestedActions
    };

    res.json(response);
  }));

  /**
   * POST /api/conversations/:id/complete
   * End the session and generate the story
   */
  router.post('/:id/complete', asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;
    const body = CompleteSessionRequestSchema.parse(req.body);

    const story = await conversationService.endSession(id, body.approved);

    res.json({
      storyId: story.id,
      message: 'Success story has been saved!'
    });
  }));

  /**
   * POST /api/conversations/:id/changes
   * Request changes to the summary
   */
  router.post('/:id/changes', asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;
    const body = RequestChangesSchema.parse(req.body);

    const result = await conversationService.requestChanges(id, body.feedback);

    const response: SendMessageResponse = {
      message: {
        id: result.message.id,
        role: result.message.role,
        content: result.message.content,
        timestamp: result.message.timestamp.toISOString()
      },
      currentPhase: result.currentPhase,
      isComplete: result.isComplete,
      progress: result.progress,
      suggestedActions: result.suggestedActions
    };

    res.json(response);
  }));

  /**
   * GET /api/conversations/:id/history
   * Get conversation history
   */
  router.get('/:id/history', asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;
    const messages = await conversationService.getHistory(id);

    res.json({
      messages: messages.map(m => ({
        id: m.id,
        role: m.role,
        content: m.content,
        timestamp: m.timestamp.toISOString(),
        metadata: m.metadata
      }))
    });
  }));

  return router;
}
