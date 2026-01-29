import { promises as fs } from 'fs';
import { join } from 'path';
import { Story } from '../../domain/entities/Story.js';
import { Session } from '../../domain/entities/Session.js';
import { IStorageProvider, StoryFilter } from '../../domain/interfaces/IStorageProvider.js';

/**
 * File-based storage provider implementation
 */
export class FileStorageProvider implements IStorageProvider {
  readonly name = 'file';
  private basePath: string;
  private storiesPath: string;
  private sessionsPath: string;

  constructor(basePath: string = './data/stories') {
    this.basePath = basePath;
    this.storiesPath = join(basePath, 'stories');
    this.sessionsPath = join(basePath, 'sessions');
  }

  async saveStory(story: Story): Promise<string> {
    await this.ensureDirectories();
    
    const filePath = join(this.storiesPath, `${story.id}.json`);
    await fs.writeFile(filePath, JSON.stringify(story, null, 2), 'utf-8');
    
    return story.id;
  }

  async getStory(id: string): Promise<Story | null> {
    try {
      const filePath = join(this.storiesPath, `${id}.json`);
      const content = await fs.readFile(filePath, 'utf-8');
      const story = JSON.parse(content) as Story;
      
      // Restore Date objects
      story.createdAt = new Date(story.createdAt);
      story.updatedAt = new Date(story.updatedAt);
      
      return story;
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === 'ENOENT') {
        return null;
      }
      throw error;
    }
  }

  async listStories(filter?: StoryFilter): Promise<Story[]> {
    await this.ensureDirectories();
    
    const files = await fs.readdir(this.storiesPath);
    const jsonFiles = files.filter(f => f.endsWith('.json'));
    
    const stories: Story[] = [];
    
    for (const file of jsonFiles) {
      const content = await fs.readFile(join(this.storiesPath, file), 'utf-8');
      const story = JSON.parse(content) as Story;
      
      // Restore Date objects
      story.createdAt = new Date(story.createdAt);
      story.updatedAt = new Date(story.updatedAt);
      
      stories.push(story);
    }
    
    // Apply filters
    let filtered = stories;
    
    if (filter) {
      if (filter.contributorName) {
        filtered = filtered.filter(s => 
          s.contributor.name.toLowerCase().includes(filter.contributorName!.toLowerCase())
        );
      }
      
      if (filter.team) {
        filtered = filtered.filter(s => 
          s.contributor.team?.toLowerCase().includes(filter.team!.toLowerCase())
        );
      }
      
      if (filter.tags && filter.tags.length > 0) {
        filtered = filtered.filter(s => 
          filter.tags!.some(tag => s.tags.includes(tag))
        );
      }
      
      if (filter.dateRange) {
        if (filter.dateRange.from) {
          filtered = filtered.filter(s => s.createdAt >= filter.dateRange!.from!);
        }
        if (filter.dateRange.to) {
          filtered = filtered.filter(s => s.createdAt <= filter.dateRange!.to!);
        }
      }
      
      if (filter.searchTerm) {
        const term = filter.searchTerm.toLowerCase();
        filtered = filtered.filter(s => 
          s.title.toLowerCase().includes(term) ||
          s.problem.summary.toLowerCase().includes(term) ||
          s.solution.summary.toLowerCase().includes(term)
        );
      }
    }
    
    // Sort by created date descending
    filtered.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
    
    // Apply pagination
    if (filter?.offset) {
      filtered = filtered.slice(filter.offset);
    }
    if (filter?.limit) {
      filtered = filtered.slice(0, filter.limit);
    }
    
    return filtered;
  }

  async deleteStory(id: string): Promise<void> {
    const filePath = join(this.storiesPath, `${id}.json`);
    await fs.unlink(filePath);
  }

  async updateStory(id: string, updates: Partial<Story>): Promise<Story> {
    const existing = await this.getStory(id);
    if (!existing) {
      throw new Error(`Story ${id} not found`);
    }
    
    const updated: Story = {
      ...existing,
      ...updates,
      id: existing.id, // Prevent ID change
      updatedAt: new Date()
    };
    
    await this.saveStory(updated);
    return updated;
  }

  async saveSession(session: Session): Promise<string> {
    await this.ensureDirectories();
    
    const filePath = join(this.sessionsPath, `${session.id}.json`);
    await fs.writeFile(filePath, JSON.stringify(session, null, 2), 'utf-8');
    
    return session.id;
  }

  async getSession(id: string): Promise<Session | null> {
    try {
      const filePath = join(this.sessionsPath, `${id}.json`);
      const content = await fs.readFile(filePath, 'utf-8');
      const session = JSON.parse(content) as Session;
      
      // Restore Date objects
      session.createdAt = new Date(session.createdAt);
      session.updatedAt = new Date(session.updatedAt);
      session.messages.forEach(m => {
        m.timestamp = new Date(m.timestamp);
      });
      
      return session;
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === 'ENOENT') {
        return null;
      }
      throw error;
    }
  }

  async deleteSession(id: string): Promise<void> {
    const filePath = join(this.sessionsPath, `${id}.json`);
    try {
      await fs.unlink(filePath);
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code !== 'ENOENT') {
        throw error;
      }
    }
  }

  async isReady(): Promise<boolean> {
    try {
      await this.ensureDirectories();
      return true;
    } catch {
      return false;
    }
  }

  private async ensureDirectories(): Promise<void> {
    await fs.mkdir(this.storiesPath, { recursive: true });
    await fs.mkdir(this.sessionsPath, { recursive: true });
  }
}
