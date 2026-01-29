import { 
  ILLMProvider, 
  LLMMessage, 
  LLMOptions, 
  LLMResponse 
} from '../../domain/interfaces/ILLMProvider.js';

/**
 * Mock LLM provider for testing
 */
export class MockLLMProvider implements ILLMProvider {
  readonly name = 'mock';
  private responses: string[] = [];
  private responseIndex = 0;

  constructor(responses?: string[]) {
    this.responses = responses || [
      "This is a mock response for testing purposes.",
      "Another mock response.",
      "Yet another mock response."
    ];
  }

  /**
   * Set custom responses for testing
   */
  setResponses(responses: string[]): void {
    this.responses = responses;
    this.responseIndex = 0;
  }

  async chat(messages: LLMMessage[], options?: LLMOptions): Promise<LLMResponse> {
    // Simulate some processing delay
    await new Promise(resolve => setTimeout(resolve, 100));
    
    const content = this.responses[this.responseIndex % this.responses.length];
    this.responseIndex++;
    
    return {
      content,
      usage: {
        promptTokens: messages.reduce((acc, m) => acc + m.content.length / 4, 0),
        completionTokens: content.length / 4,
        totalTokens: (messages.reduce((acc, m) => acc + m.content.length / 4, 0)) + content.length / 4
      },
      model: 'mock-model',
      finishReason: 'stop'
    };
  }

  async *stream(messages: LLMMessage[], options?: LLMOptions): AsyncIterable<string> {
    const content = this.responses[this.responseIndex % this.responses.length];
    this.responseIndex++;
    
    // Stream word by word
    const words = content.split(' ');
    for (const word of words) {
      await new Promise(resolve => setTimeout(resolve, 50));
      yield word + ' ';
    }
  }

  async isReady(): Promise<boolean> {
    return true;
  }
}
