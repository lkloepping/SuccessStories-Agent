import Anthropic from '@anthropic-ai/sdk';
import { 
  ILLMProvider, 
  LLMMessage, 
  LLMOptions, 
  LLMResponse 
} from '../../domain/interfaces/ILLMProvider.js';

/**
 * Anthropic implementation of the LLM provider interface
 */
export class AnthropicProvider implements ILLMProvider {
  readonly name = 'anthropic';
  private client: Anthropic;
  private defaultModel: string;

  constructor(apiKey: string, model: string = 'claude-3-sonnet-20240229') {
    this.client = new Anthropic({ apiKey });
    this.defaultModel = model;
  }

  async chat(messages: LLMMessage[], options?: LLMOptions): Promise<LLMResponse> {
    const model = options?.model || this.defaultModel;
    
    // Separate system message from conversation
    const systemMessage = messages.find(m => m.role === 'system');
    const conversationMessages = messages.filter(m => m.role !== 'system');
    
    const response = await (this.client as any).messages.create({
      model,
      max_tokens: options?.maxTokens ?? 1024,
      system: systemMessage?.content,
      messages: conversationMessages.map(m => ({
        role: m.role as 'user' | 'assistant',
        content: m.content
      })),
      stop_sequences: options?.stopSequences
    });

    const textBlock = response.content.find(
      (block: any) => block.type === 'text'
    );
    
    return {
      content: textBlock?.text ?? '',
      usage: {
        promptTokens: response.usage.input_tokens,
        completionTokens: response.usage.output_tokens,
        totalTokens: response.usage.input_tokens + response.usage.output_tokens
      },
      model: response.model,
      finishReason: this.mapStopReason(response.stop_reason)
    };
  }

  async *stream(messages: LLMMessage[], options?: LLMOptions): AsyncIterable<string> {
    const model = options?.model || this.defaultModel;
    
    // Separate system message from conversation
    const systemMessage = messages.find(m => m.role === 'system');
    const conversationMessages = messages.filter(m => m.role !== 'system');
    
    const stream = (this.client as any).messages.stream({
      model,
      max_tokens: options?.maxTokens ?? 1024,
      system: systemMessage?.content,
      messages: conversationMessages.map(m => ({
        role: m.role as 'user' | 'assistant',
        content: m.content
      })),
      stop_sequences: options?.stopSequences
    });

    for await (const event of stream) {
      if (
        event.type === 'content_block_delta' && 
        event.delta.type === 'text_delta'
      ) {
        yield event.delta.text;
      }
    }
  }

  async isReady(): Promise<boolean> {
    try {
      // Simple test - try to create a minimal message
      await (this.client as any).messages.create({
        model: this.defaultModel,
        max_tokens: 10,
        messages: [{ role: 'user', content: 'Hi' }]
      });
      return true;
    } catch {
      return false;
    }
  }

  private mapStopReason(reason: string | null): LLMResponse['finishReason'] {
    switch (reason) {
      case 'end_turn': return 'stop';
      case 'max_tokens': return 'length';
      case 'stop_sequence': return 'stop';
      default: return undefined;
    }
  }
}
