/**
 * Represents a message in the conversation
 */
export interface Message {
  /** Unique identifier for the message */
  id: string;
  
  /** Role of the message sender */
  role: MessageRole;
  
  /** Content of the message */
  content: string;
  
  /** Timestamp when the message was created */
  timestamp: Date;
  
  /** Optional metadata about the message */
  metadata?: MessageMetadata;
}

export enum MessageRole {
  USER = 'user',
  ASSISTANT = 'assistant',
  SYSTEM = 'system'
}

export interface MessageMetadata {
  /** Whether this message was transcribed from voice */
  isVoiceTranscription?: boolean;
  
  /** The phase during which this message was sent */
  phase?: string;
  
  /** Processing time in milliseconds */
  processingTime?: number;
}

/**
 * Creates a new message
 */
export function createMessage(
  id: string,
  role: MessageRole,
  content: string,
  metadata?: MessageMetadata
): Message {
  return {
    id,
    role,
    content,
    timestamp: new Date(),
    metadata
  };
}

/**
 * Converts messages to the format expected by LLM providers
 */
export function toProviderFormat(messages: Message[]): Array<{ role: string; content: string }> {
  return messages.map(msg => ({
    role: msg.role === MessageRole.ASSISTANT ? 'assistant' : msg.role === MessageRole.USER ? 'user' : 'system',
    content: msg.content
  }));
}
