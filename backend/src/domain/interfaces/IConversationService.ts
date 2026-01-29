import { Session, ContributorInfo } from '../entities/Session.js';
import { Story } from '../entities/Story.js';
import { Message } from '../entities/Message.js';
import { StoryPhase } from '../value-objects/StoryPhase.js';

/**
 * Response from sending a message in a conversation
 */
export interface ConversationResponse {
  /** The assistant's response message */
  message: Message;
  
  /** Current phase after processing */
  currentPhase: StoryPhase;
  
  /** Whether the conversation is complete */
  isComplete: boolean;
  
  /** Progress indicator (0-100) */
  progress: number;
  
  /** Suggested actions for the UI */
  suggestedActions?: string[];
}

/**
 * Options for starting a new session
 */
export interface StartSessionOptions {
  /** Custom greeting message */
  customGreeting?: string;
  
  /** Skip greeting and go straight to first question */
  skipGreeting?: boolean;
  
  /** Pre-populate some story data */
  initialData?: {
    problem?: string;
    team?: string;
    projectName?: string;
  };
}

/**
 * Interface for the conversation service.
 * Manages the interview flow and state machine.
 */
export interface IConversationService {
  /**
   * Start a new interview session
   * @param contributor - Information about the contributor
   * @param options - Optional session configuration
   * @returns Promise resolving to the new session with initial message
   */
  startSession(
    contributor: ContributorInfo,
    options?: StartSessionOptions
  ): Promise<{ session: Session; greeting: Message }>;
  
  /**
   * Send a message in an existing session
   * @param sessionId - The session ID
   * @param content - The message content
   * @param isVoiceTranscription - Whether the message came from voice input
   * @returns Promise resolving to the conversation response
   */
  sendMessage(
    sessionId: string,
    content: string,
    isVoiceTranscription?: boolean
  ): Promise<ConversationResponse>;
  
  /**
   * Get the current state of a session
   * @param sessionId - The session ID
   * @returns Promise resolving to the session or null
   */
  getSession(sessionId: string): Promise<Session | null>;
  
  /**
   * End a session and generate the final story
   * @param sessionId - The session ID
   * @param approved - Whether the user approved the summary
   * @returns Promise resolving to the completed story
   */
  endSession(sessionId: string, approved: boolean): Promise<Story>;
  
  /**
   * Request changes to the current summary
   * @param sessionId - The session ID
   * @param feedback - What the user wants changed
   * @returns Promise resolving to updated conversation response
   */
  requestChanges(
    sessionId: string,
    feedback: string
  ): Promise<ConversationResponse>;
  
  /**
   * Get conversation history for a session
   * @param sessionId - The session ID
   * @returns Promise resolving to array of messages
   */
  getHistory(sessionId: string): Promise<Message[]>;
  
  /**
   * Calculate progress percentage for a session
   * @param session - The session
   * @returns Progress as 0-100
   */
  calculateProgress(session: Session): number;
}

/**
 * Service token for dependency injection
 */
export const CONVERSATION_SERVICE_TOKEN = 'IConversationService';
