import { Story } from '../../domain/entities/Story.js';
import { Session } from '../../domain/entities/Session.js';
import { IStorageProvider, StoryFilter } from '../../domain/interfaces/IStorageProvider.js';

/**
 * In-memory storage provider implementation
 * Useful for testing or ephemeral use cases
 */
export class InMemoryStorageProvider implements IStorageProvider {
  readonly name = 'memory';
  private stories = new Map<string, Story>();
  private sessions = new Map<string, Session>();

  async saveStory(story: Story): Promise<string> {
    this.stories.set(story.id, { ...story });
    return story.id;
  }

  async getStory(id: string): Promise<Story | null> {
    const story = this.stories.get(id);
    return story ? { ...story } : null;
  }

  async listStories(filter?: StoryFilter): Promise<Story[]> {
    let stories = Array.from(this.stories.values());
    
    if (filter) {
      if (filter.contributorName) {
        stories = stories.filter(s => 
          s.contributor.name.toLowerCase().includes(filter.contributorName!.toLowerCase())
        );
      }
      
      if (filter.team) {
        stories = stories.filter(s => 
          s.contributor.team?.toLowerCase().includes(filter.team!.toLowerCase())
        );
      }
      
      if (filter.tags && filter.tags.length > 0) {
        stories = stories.filter(s => 
          filter.tags!.some(tag => s.tags.includes(tag))
        );
      }
      
      if (filter.dateRange) {
        if (filter.dateRange.from) {
          stories = stories.filter(s => s.createdAt >= filter.dateRange!.from!);
        }
        if (filter.dateRange.to) {
          stories = stories.filter(s => s.createdAt <= filter.dateRange!.to!);
        }
      }
      
      if (filter.searchTerm) {
        const term = filter.searchTerm.toLowerCase();
        stories = stories.filter(s => 
          s.title.toLowerCase().includes(term) ||
          s.problem.summary.toLowerCase().includes(term) ||
          s.solution.summary.toLowerCase().includes(term)
        );
      }
    }
    
    // Sort by created date descending
    stories.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
    
    // Apply pagination
    if (filter?.offset) {
      stories = stories.slice(filter.offset);
    }
    if (filter?.limit) {
      stories = stories.slice(0, filter.limit);
    }
    
    return stories.map(s => ({ ...s }));
  }

  async deleteStory(id: string): Promise<void> {
    this.stories.delete(id);
  }

  async updateStory(id: string, updates: Partial<Story>): Promise<Story> {
    const existing = this.stories.get(id);
    if (!existing) {
      throw new Error(`Story ${id} not found`);
    }
    
    const updated: Story = {
      ...existing,
      ...updates,
      id: existing.id,
      updatedAt: new Date()
    };
    
    this.stories.set(id, updated);
    return { ...updated };
  }

  async saveSession(session: Session): Promise<string> {
    this.sessions.set(session.id, { ...session });
    return session.id;
  }

  async getSession(id: string): Promise<Session | null> {
    const session = this.sessions.get(id);
    return session ? { ...session } : null;
  }

  async deleteSession(id: string): Promise<void> {
    this.sessions.delete(id);
  }

  async isReady(): Promise<boolean> {
    return true;
  }

  /**
   * Clear all data (useful for testing)
   */
  clear(): void {
    this.stories.clear();
    this.sessions.clear();
  }
}
