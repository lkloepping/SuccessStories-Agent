import { z } from 'zod';
import { StoryPhase } from '../../domain/value-objects/StoryPhase.js';

/**
 * Request to start a new conversation session
 */
export const StartSessionRequestSchema = z.object({
  contributor: z.object({
    name: z.string().min(1, 'Name is required'),
    email: z.string().email().optional(),
    team: z.string().optional(),
    role: z.string().optional()
  }),
  options: z.object({
    customGreeting: z.string().optional(),
    skipGreeting: z.boolean().optional(),
    initialData: z.object({
      problem: z.string().optional(),
      team: z.string().optional(),
      projectName: z.string().optional()
    }).optional()
  }).optional()
});

export type StartSessionRequest = z.infer<typeof StartSessionRequestSchema>;

/**
 * Response after starting a session
 */
export interface StartSessionResponse {
  sessionId: string;
  greeting: {
    id: string;
    content: string;
    timestamp: string;
  };
  currentPhase: StoryPhase;
  progress: number;
}

/**
 * Request to send a message
 */
export const SendMessageRequestSchema = z.object({
  content: z.string().min(1, 'Message content is required'),
  isVoiceTranscription: z.boolean().optional()
});

export type SendMessageRequest = z.infer<typeof SendMessageRequestSchema>;

/**
 * Response after sending a message
 */
export interface SendMessageResponse {
  message: {
    id: string;
    role: string;
    content: string;
    timestamp: string;
  };
  currentPhase: StoryPhase;
  isComplete: boolean;
  progress: number;
  suggestedActions?: string[];
  storyId?: string; // Included if conversation is complete
}

/**
 * Response for getting session details
 */
export interface GetSessionResponse {
  id: string;
  contributor: {
    name: string;
    email?: string;
    team?: string;
    role?: string;
  };
  currentPhase: StoryPhase;
  progress: number;
  isActive: boolean;
  messages: Array<{
    id: string;
    role: string;
    content: string;
    timestamp: string;
  }>;
  extractedData: Record<string, unknown>;
  createdAt: string;
  updatedAt: string;
}

/**
 * Request to complete a session
 */
export const CompleteSessionRequestSchema = z.object({
  approved: z.boolean()
});

export type CompleteSessionRequest = z.infer<typeof CompleteSessionRequestSchema>;

/**
 * Response after completing a session
 */
export interface CompleteSessionResponse {
  storyId: string;
  message: string;
}

/**
 * Request to request changes
 */
export const RequestChangesSchema = z.object({
  feedback: z.string().min(1, 'Feedback is required')
});

export type RequestChangesRequest = z.infer<typeof RequestChangesSchema>;
