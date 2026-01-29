import { useState, useCallback } from 'react';
import { 
  conversationApi, 
  Message, 
  StoryPhase, 
  Contributor,
  ApiRequestError 
} from '../api/client';

interface ConversationState {
  sessionId: string | null;
  messages: Message[];
  currentPhase: StoryPhase;
  progress: number;
  isComplete: boolean;
  isLoading: boolean;
  error: string | null;
  suggestedActions: string[];
  storyId: string | null;
}

const initialState: ConversationState = {
  sessionId: null,
  messages: [],
  currentPhase: 'GREETING',
  progress: 0,
  isComplete: false,
  isLoading: false,
  error: null,
  suggestedActions: [],
  storyId: null,
};

export function useConversation() {
  const [state, setState] = useState<ConversationState>(initialState);

  const startSession = useCallback(async (contributor: Contributor) => {
    setState(prev => ({ ...prev, isLoading: true, error: null }));
    
    try {
      const response = await conversationApi.startSession(contributor);
      
      setState(prev => ({
        ...prev,
        sessionId: response.sessionId,
        messages: [response.greeting],
        currentPhase: response.currentPhase,
        progress: response.progress,
        isLoading: false,
      }));
      
      return response;
    } catch (error) {
      const message = error instanceof ApiRequestError 
        ? error.message 
        : 'Failed to start session';
      setState(prev => ({ ...prev, isLoading: false, error: message }));
      throw error;
    }
  }, []);

  const sendMessage = useCallback(async (
    content: string, 
    isVoiceTranscription: boolean = false
  ) => {
    if (!state.sessionId) {
      throw new Error('No active session');
    }

    // Optimistically add user message
    const userMessage: Message = {
      id: `temp-${Date.now()}`,
      role: 'user',
      content,
      timestamp: new Date().toISOString(),
    };

    setState(prev => ({
      ...prev,
      messages: [...prev.messages, userMessage],
      isLoading: true,
      error: null,
    }));

    try {
      const response = await conversationApi.sendMessage(
        state.sessionId,
        content,
        isVoiceTranscription
      );

      setState(prev => ({
        ...prev,
        messages: [
          ...prev.messages.filter(m => m.id !== userMessage.id),
          { ...userMessage, id: `user-${Date.now()}` },
          response.message,
        ],
        currentPhase: response.currentPhase,
        progress: response.progress,
        isComplete: response.isComplete,
        suggestedActions: response.suggestedActions || [],
        storyId: response.storyId || prev.storyId,
        isLoading: false,
      }));

      return response;
    } catch (error) {
      const message = error instanceof ApiRequestError 
        ? error.message 
        : 'Failed to send message';
      setState(prev => ({
        ...prev,
        messages: prev.messages.filter(m => m.id !== userMessage.id),
        isLoading: false,
        error: message,
      }));
      throw error;
    }
  }, [state.sessionId]);

  const completeSession = useCallback(async (approved: boolean) => {
    if (!state.sessionId) {
      throw new Error('No active session');
    }

    setState(prev => ({ ...prev, isLoading: true, error: null }));

    try {
      const response = await conversationApi.completeSession(
        state.sessionId,
        approved
      );

      setState(prev => ({
        ...prev,
        isComplete: true,
        storyId: response.storyId,
        isLoading: false,
      }));

      return response;
    } catch (error) {
      const message = error instanceof ApiRequestError 
        ? error.message 
        : 'Failed to complete session';
      setState(prev => ({ ...prev, isLoading: false, error: message }));
      throw error;
    }
  }, [state.sessionId]);

  const requestChanges = useCallback(async (feedback: string) => {
    if (!state.sessionId) {
      throw new Error('No active session');
    }

    setState(prev => ({ ...prev, isLoading: true, error: null }));

    try {
      const response = await conversationApi.requestChanges(
        state.sessionId,
        feedback
      );

      setState(prev => ({
        ...prev,
        messages: [...prev.messages, response.message],
        currentPhase: response.currentPhase,
        progress: response.progress,
        suggestedActions: response.suggestedActions || [],
        isLoading: false,
      }));

      return response;
    } catch (error) {
      const message = error instanceof ApiRequestError 
        ? error.message 
        : 'Failed to request changes';
      setState(prev => ({ ...prev, isLoading: false, error: message }));
      throw error;
    }
  }, [state.sessionId]);

  const reset = useCallback(() => {
    setState(initialState);
  }, []);

  const clearError = useCallback(() => {
    setState(prev => ({ ...prev, error: null }));
  }, []);

  return {
    ...state,
    startSession,
    sendMessage,
    completeSession,
    requestChanges,
    reset,
    clearError,
  };
}
