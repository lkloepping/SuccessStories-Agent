import { Story } from '../../domain/entities/Story.js';
import { IStorageProvider, StoryFilter } from '../../domain/interfaces/IStorageProvider.js';

/**
 * Story service for managing completed stories
 */
export class StoryService {
  constructor(private storageProvider: IStorageProvider) {}

  /**
   * Get a story by ID
   */
  async getStory(id: string): Promise<Story | null> {
    return this.storageProvider.getStory(id);
  }

  /**
   * List all stories with optional filtering
   */
  async listStories(filter?: StoryFilter): Promise<Story[]> {
    return this.storageProvider.listStories(filter);
  }

  /**
   * Delete a story
   */
  async deleteStory(id: string): Promise<void> {
    return this.storageProvider.deleteStory(id);
  }

  /**
   * Update a story
   */
  async updateStory(id: string, updates: Partial<Story>): Promise<Story> {
    return this.storageProvider.updateStory(id, updates);
  }

  /**
   * Get stories by contributor
   */
  async getStoriesByContributor(name: string): Promise<Story[]> {
    return this.storageProvider.listStories({ contributorName: name });
  }

  /**
   * Get stories by team
   */
  async getStoriesByTeam(team: string): Promise<Story[]> {
    return this.storageProvider.listStories({ team });
  }

  /**
   * Search stories
   */
  async searchStories(term: string): Promise<Story[]> {
    return this.storageProvider.listStories({ searchTerm: term });
  }

  /**
   * Get stories by tags
   */
  async getStoriesByTags(tags: string[]): Promise<Story[]> {
    return this.storageProvider.listStories({ tags });
  }

  /**
   * Get recent stories
   */
  async getRecentStories(limit: number = 10): Promise<Story[]> {
    return this.storageProvider.listStories({ limit });
  }

  /**
   * Add tags to a story
   */
  async addTags(id: string, tags: string[]): Promise<Story> {
    const story = await this.getStory(id);
    if (!story) {
      throw new Error(`Story ${id} not found`);
    }

    const uniqueTags = [...new Set([...story.tags, ...tags])];
    return this.updateStory(id, { tags: uniqueTags });
  }

  /**
   * Remove tags from a story
   */
  async removeTags(id: string, tags: string[]): Promise<Story> {
    const story = await this.getStory(id);
    if (!story) {
      throw new Error(`Story ${id} not found`);
    }

    const remainingTags = story.tags.filter(t => !tags.includes(t));
    return this.updateStory(id, { tags: remainingTags });
  }
}
