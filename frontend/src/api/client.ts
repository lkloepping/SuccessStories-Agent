/**
 * API Client for Success Stories Agent
 * In production (GitHub Pages), set VITE_API_URL to your backend URL (e.g. https://your-app.onrender.com)
 */

const BASE_URL = import.meta.env.VITE_API_URL || '';
const API_BASE = BASE_URL ? `${BASE_URL}/api` : '/api';

// Types
export interface Contributor {
  name: string;
  email?: string;
  team?: string;
  role?: string;
}

export interface Message {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: string;
}

export type StoryPhase = 
  | 'GREETING'
  | 'PROBLEM_DISCOVERY'
  | 'SOLUTION_DISCOVERY'
  | 'BARRIERS_DISCOVERY'
  | 'RESOLUTION_METRICS'
  | 'SUMMARY'
  | 'REFINEMENT'
  | 'COMPLETED';

export interface StartSessionResponse {
  sessionId: string;
  greeting: Message;
  currentPhase: StoryPhase;
  progress: number;
}

export interface SendMessageResponse {
  message: Message;
  currentPhase: StoryPhase;
  isComplete: boolean;
  progress: number;
  suggestedActions?: string[];
  storyId?: string;
}

export interface SessionResponse {
  id: string;
  contributor: Contributor;
  currentPhase: StoryPhase;
  progress: number;
  isActive: boolean;
  messages: Message[];
  extractedData: Record<string, unknown>;
  createdAt: string;
  updatedAt: string;
}

export interface Story {
  id: string;
  title: string;
  contributor: Contributor;
  problem: { summary: string; details: string };
  solution: { summary: string; details: string };
  barriers: { summary: string; details: string };
  resolution: { summary: string; details: string };
  metrics: Array<{ type: string; description: string }>;
  takeaways: string[];
  tags: string[];
  createdAt: string;
  updatedAt: string;
}

export interface ApiError {
  error: {
    code: string;
    message: string;
    details?: Record<string, string[]>;
  };
}

// API Error class
export class ApiRequestError extends Error {
  constructor(
    message: string,
    public code: string,
    public status: number,
    public details?: Record<string, string[]>
  ) {
    super(message);
    this.name = 'ApiRequestError';
  }
}

// Helper function for API calls
async function request<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const url = `${API_BASE}${endpoint}`;
  
  const response = await fetch(url, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
  });

  if (!response.ok) {
    let errorData: ApiError;
    try {
      errorData = await response.json();
    } catch {
      throw new ApiRequestError(
        'An unexpected error occurred',
        'UNKNOWN_ERROR',
        response.status
      );
    }
    throw new ApiRequestError(
      errorData.error.message,
      errorData.error.code,
      response.status,
      errorData.error.details
    );
  }

  // Handle 204 No Content
  if (response.status === 204) {
    return undefined as T;
  }

  return response.json();
}

// Conversation API
export const conversationApi = {
  /**
   * Start a new interview session
   */
  startSession: async (
    contributor: Contributor,
    options?: {
      customGreeting?: string;
      skipGreeting?: boolean;
    }
  ): Promise<StartSessionResponse> => {
    return request<StartSessionResponse>('/conversations', {
      method: 'POST',
      body: JSON.stringify({ contributor, options }),
    });
  },

  /**
   * Get session details
   */
  getSession: async (sessionId: string): Promise<SessionResponse> => {
    return request<SessionResponse>(`/conversations/${sessionId}`);
  },

  /**
   * Send a message in the conversation
   */
  sendMessage: async (
    sessionId: string,
    content: string,
    isVoiceTranscription: boolean = false
  ): Promise<SendMessageResponse> => {
    return request<SendMessageResponse>(`/conversations/${sessionId}/messages`, {
      method: 'POST',
      body: JSON.stringify({ content, isVoiceTranscription }),
    });
  },

  /**
   * Complete the session and save the story
   */
  completeSession: async (
    sessionId: string,
    approved: boolean
  ): Promise<{ storyId: string; message: string }> => {
    return request(`/conversations/${sessionId}/complete`, {
      method: 'POST',
      body: JSON.stringify({ approved }),
    });
  },

  /**
   * Request changes to the summary
   */
  requestChanges: async (
    sessionId: string,
    feedback: string
  ): Promise<SendMessageResponse> => {
    return request<SendMessageResponse>(`/conversations/${sessionId}/changes`, {
      method: 'POST',
      body: JSON.stringify({ feedback }),
    });
  },

  /**
   * Get conversation history
   */
  getHistory: async (sessionId: string): Promise<{ messages: Message[] }> => {
    return request(`/conversations/${sessionId}/history`);
  },
};

// Stories API
export const storiesApi = {
  /**
   * List all stories
   */
  listStories: async (params?: {
    contributorName?: string;
    team?: string;
    tags?: string;
    searchTerm?: string;
    limit?: number;
    offset?: number;
  }): Promise<{ stories: Story[]; total: number }> => {
    const searchParams = new URLSearchParams();
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined) {
          searchParams.append(key, String(value));
        }
      });
    }
    const query = searchParams.toString();
    return request(`/stories${query ? `?${query}` : ''}`);
  },

  /**
   * Get a single story
   */
  getStory: async (id: string): Promise<Story> => {
    return request(`/stories/${id}`);
  },

  /**
   * Delete a story
   */
  deleteStory: async (id: string): Promise<void> => {
    return request(`/stories/${id}`, { method: 'DELETE' });
  },

  /**
   * Export a story
   */
  exportStory: async (
    id: string,
    format: 'markdown' | 'json' | 'html' | 'slack' = 'markdown'
  ): Promise<string> => {
    const exportBase = BASE_URL ? `${BASE_URL}/api` : '/api';
    const response = await fetch(`${exportBase}/stories/${id}/export?format=${format}`);
    if (!response.ok) {
      throw new ApiRequestError('Export failed', 'EXPORT_ERROR', response.status);
    }
    return response.text();
  },
};

// Health API
export const healthApi = {
  /**
   * Basic health check
   */
  check: async (): Promise<{ status: string; timestamp: string }> => {
    const healthUrl = BASE_URL ? `${BASE_URL}/health` : '/health';
    const response = await fetch(healthUrl);
    return response.json();
  },

  /**
   * Detailed health check
   */
  detailed: async (): Promise<{
    status: 'healthy' | 'degraded' | 'unhealthy';
    services: Record<string, { status: string; name: string }>;
  }> => {
    const healthUrl = BASE_URL ? `${BASE_URL}/health/detailed` : '/health/detailed';
    const response = await fetch(healthUrl);
    return response.json();
  },
};
