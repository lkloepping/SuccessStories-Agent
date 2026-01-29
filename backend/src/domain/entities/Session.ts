import { Message } from './Message.js';
import { StoryPhase } from '../value-objects/StoryPhase.js';

/**
 * Represents a conversation session for collecting a success story
 */
export interface Session {
  /** Unique session identifier */
  id: string;
  
  /** Information about the contributor */
  contributor: ContributorInfo;
  
  /** Current phase of the interview */
  currentPhase: StoryPhase;
  
  /** Number of follow-up questions asked in current phase */
  followUpCount: number;
  
  /** All messages in the conversation */
  messages: Message[];
  
  /** Extracted story data (progressively built) */
  extractedData: ExtractedStoryData;
  
  /** Session timestamps */
  createdAt: Date;
  updatedAt: Date;
  
  /** Whether the session is still active */
  isActive: boolean;
}

/**
 * Information about the person contributing the story
 */
export interface ContributorInfo {
  /** Name of the contributor */
  name: string;
  
  /** Email address (optional) */
  email?: string;
  
  /** Team or department */
  team?: string;
  
  /** Role/title */
  role?: string;
}

/**
 * Story data extracted during the conversation
 */
export interface ExtractedStoryData {
  /** The problem or challenge */
  problem?: string;
  
  /** Impact of the problem */
  problemImpact?: string;
  
  /** The solution implemented */
  solution?: string;
  
  /** Technical details of the solution */
  solutionDetails?: string;
  
  /** Barriers and challenges faced */
  barriers?: string[];
  
  /** How barriers were overcome */
  barrierResolutions?: string[];
  
  /** The resolution/outcome */
  resolution?: string;
  
  /** Success metrics and indicators */
  metrics?: string[];
  
  /** Lessons learned */
  lessonsLearned?: string[];
  
  /** What they would do differently */
  retrospective?: string;
}

/**
 * Creates a new session
 */
export function createSession(id: string, contributor: ContributorInfo): Session {
  return {
    id,
    contributor,
    currentPhase: StoryPhase.GREETING,
    followUpCount: 0,
    messages: [],
    extractedData: {},
    createdAt: new Date(),
    updatedAt: new Date(),
    isActive: true
  };
}

/**
 * Advances the session to the next phase
 */
export function advancePhase(session: Session, nextPhase: StoryPhase): Session {
  return {
    ...session,
    currentPhase: nextPhase,
    followUpCount: 0,
    updatedAt: new Date()
  };
}

/**
 * Increments the follow-up count for the current phase
 */
export function incrementFollowUp(session: Session): Session {
  return {
    ...session,
    followUpCount: session.followUpCount + 1,
    updatedAt: new Date()
  };
}

/**
 * Adds a message to the session
 */
export function addMessage(session: Session, message: Message): Session {
  return {
    ...session,
    messages: [...session.messages, message],
    updatedAt: new Date()
  };
}

/**
 * Updates extracted data in the session
 */
export function updateExtractedData(
  session: Session, 
  data: Partial<ExtractedStoryData>
): Session {
  return {
    ...session,
    extractedData: { ...session.extractedData, ...data },
    updatedAt: new Date()
  };
}
