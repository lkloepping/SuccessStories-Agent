import React, { useRef, useEffect } from 'react';
import { Message, StoryPhase } from '../../api/client';
import { MessageBubble } from './MessageBubble';
import { TypingIndicator } from './TypingIndicator';

interface ChatWindowProps {
  messages: Message[];
  currentPhase: StoryPhase;
  isLoading: boolean;
  suggestedActions: string[];
  onActionClick: (action: string) => void;
}

const PHASE_LABELS: Record<StoryPhase, string> = {
  GREETING: 'Getting Started',
  PROBLEM_DISCOVERY: 'Understanding the Challenge',
  SOLUTION_DISCOVERY: 'Exploring the Solution',
  BARRIERS_DISCOVERY: 'Obstacles Overcome',
  RESOLUTION_METRICS: 'Results & Impact',
  SUMMARY: 'Review',
  REFINEMENT: 'Making Changes',
  COMPLETED: 'Complete!',
};

export const ChatWindow: React.FC<ChatWindowProps> = ({
  messages,
  currentPhase,
  isLoading,
  suggestedActions,
  onActionClick,
}) => {
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  return (
    <div className="chat">
      {/* Phase indicator */}
      <div className="phase-indicator">
        <span className="phase-indicator__dot" />
        <span>{PHASE_LABELS[currentPhase]}</span>
      </div>

      {/* Messages */}
      <div className="chat__messages">
        {messages.map((message) => (
          <MessageBubble key={message.id} message={message} />
        ))}
        
        {isLoading && (
          <div className="message message--assistant">
            <div className="message__avatar">🤖</div>
            <div className="message__content">
              <TypingIndicator />
            </div>
          </div>
        )}

        {/* Suggested actions */}
        {suggestedActions.length > 0 && !isLoading && (
          <div className="suggested-actions">
            {suggestedActions.map((action) => (
              <button
                key={action}
                className="suggested-action"
                onClick={() => onActionClick(action)}
              >
                {formatAction(action)}
              </button>
            ))}
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>
    </div>
  );
};

function formatAction(action: string): string {
  switch (action) {
    case 'approve':
      return '✓ Looks good!';
    case 'request_changes':
      return '✎ Request changes';
    case 'view_story':
      return '📖 View story';
    case 'start_new':
      return '+ Start new story';
    case 'skip_to_summary':
      return '⏭ Skip to summary';
    default:
      return action;
  }
}
