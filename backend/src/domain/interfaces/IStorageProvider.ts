import { Story } from '../entities/Story.js';
import { Session } from '../entities/Session.js';

/**
 * Filter options for listing stories
 */
export interface StoryFilter {
  /** Filter by contributor name */
  contributorName?: string;
  
  /** Filter by team */
  team?: string;
  
  /** Filter by tags (any match) */
  tags?: string[];
  
  /** Filter by date range */
  dateRange?: {
    from?: Date;
    to?: Date;
  };
  
  /** Search in title and content */
  searchTerm?: string;
  
  /** Limit number of results */
  limit?: number;
  
  /** Offset for pagination */
  offset?: number;
}

/**
 * Interface for storage provider implementations.
 * Allows swapping between file storage, database, or other backends.
 */
export interface IStorageProvider {
  /**
   * Provider name for identification
   */
  readonly name: string;
  
  /**
   * Save a completed story
   * @param story - The story to save
   * @returns Promise resolving to the story ID
   */
  saveStory(story: Story): Promise<string>;
  
  /**
   * Retrieve a story by ID
   * @param id - The story ID
   * @returns Promise resolving to the story or null if not found
   */
  getStory(id: string): Promise<Story | null>;
  
  /**
   * List stories with optional filtering
   * @param filter - Optional filter criteria
   * @returns Promise resolving to array of stories
   */
  listStories(filter?: StoryFilter): Promise<Story[]>;
  
  /**
   * Delete a story by ID
   * @param id - The story ID
   * @returns Promise resolving when deleted
   */
  deleteStory(id: string): Promise<void>;
  
  /**
   * Update an existing story
   * @param id - The story ID
   * @param updates - Partial story updates
   * @returns Promise resolving to the updated story
   */
  updateStory(id: string, updates: Partial<Story>): Promise<Story>;
  
  /**
   * Save a session (for recovery/continuation)
   * @param session - The session to save
   * @returns Promise resolving to the session ID
   */
  saveSession(session: Session): Promise<string>;
  
  /**
   * Retrieve a session by ID
   * @param id - The session ID
   * @returns Promise resolving to the session or null
   */
  getSession(id: string): Promise<Session | null>;
  
  /**
   * Delete a session
   * @param id - The session ID
   */
  deleteSession(id: string): Promise<void>;
  
  /**
   * Check if the storage provider is ready
   * @returns Promise resolving to true if ready
   */
  isReady(): Promise<boolean>;
}

/**
 * Service token for dependency injection
 */
export const STORAGE_PROVIDER_TOKEN = 'IStorageProvider';
