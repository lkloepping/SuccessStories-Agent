import { Message } from '../entities/Message.js';

/**
 * Options for LLM requests
 */
export interface LLMOptions {
  /** Model to use (provider-specific) */
  model?: string;
  
  /** Temperature for response randomness (0-1) */
  temperature?: number;
  
  /** Maximum tokens in response */
  maxTokens?: number;
  
  /** Stop sequences */
  stopSequences?: string[];
}

/**
 * Response from an LLM request
 */
export interface LLMResponse {
  /** The generated content */
  content: string;
  
  /** Token usage information */
  usage?: {
    promptTokens: number;
    completionTokens: number;
    totalTokens: number;
  };
  
  /** The model that was used */
  model: string;
  
  /** Finish reason */
  finishReason?: 'stop' | 'length' | 'content_filter' | 'tool_calls';
}

/**
 * Message format for LLM providers
 */
export interface LLMMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

/**
 * Interface for LLM provider implementations.
 * Allows swapping between OpenAI, Anthropic, or other providers.
 */
export interface ILLMProvider {
  /**
   * Provider name for identification
   */
  readonly name: string;
  
  /**
   * Send a chat completion request and get a full response
   * @param messages - The conversation messages
   * @param options - Optional configuration
   * @returns Promise resolving to the LLM response
   */
  chat(messages: LLMMessage[], options?: LLMOptions): Promise<LLMResponse>;
  
  /**
   * Send a chat completion request and stream the response
   * @param messages - The conversation messages
   * @param options - Optional configuration
   * @returns AsyncIterable of response chunks
   */
  stream(messages: LLMMessage[], options?: LLMOptions): AsyncIterable<string>;
  
  /**
   * Check if the provider is properly configured and ready
   * @returns Promise resolving to true if ready
   */
  isReady(): Promise<boolean>;
}

/**
 * Service token for dependency injection
 */
export const LLM_PROVIDER_TOKEN = 'ILLMProvider';
