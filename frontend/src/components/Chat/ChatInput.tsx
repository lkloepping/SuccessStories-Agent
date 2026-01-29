import React, { useState, useRef, useEffect, useCallback } from 'react';
import { useSpeechRecognition } from '../../hooks/useSpeechRecognition';

interface ChatInputProps {
  onSend: (message: string, isVoiceTranscription: boolean) => void;
  disabled?: boolean;
  placeholder?: string;
}

export const ChatInput: React.FC<ChatInputProps> = ({
  onSend,
  disabled = false,
  placeholder = 'Type your response or click the mic to speak...',
}) => {
  const [input, setInput] = useState('');
  const [isVoiceMode, setIsVoiceMode] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const handleVoiceResult = useCallback((transcript: string, isFinal: boolean) => {
    if (isFinal) {
      setInput(prev => prev + transcript + ' ');
    }
  }, []);

  const {
    isSupported: voiceSupported,
    isListening,
    interimTranscript,
    error: voiceError,
    startListening,
    stopListening,
    resetTranscript,
  } = useSpeechRecognition({
    onResult: handleVoiceResult,
    continuous: true,
  });

  // Auto-resize textarea
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 150)}px`;
    }
  }, [input, interimTranscript]);

  const handleSubmit = () => {
    const message = (input + interimTranscript).trim();
    if (message && !disabled) {
      onSend(message, isVoiceMode);
      setInput('');
      resetTranscript();
      setIsVoiceMode(false);
      if (isListening) {
        stopListening();
      }
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  const toggleVoice = () => {
    if (isListening) {
      stopListening();
      setIsVoiceMode(false);
    } else {
      startListening();
      setIsVoiceMode(true);
    }
  };

  const displayValue = input + (interimTranscript ? interimTranscript : '');

  return (
    <div className="chat__input-area">
      {voiceError && (
        <div style={{ 
          color: 'var(--color-error)', 
          fontSize: '0.75rem', 
          marginBottom: 'var(--space-sm)' 
        }}>
          {voiceError}
        </div>
      )}
      
      <div className="chat__input-container">
        <div className="chat__input-wrapper">
          <textarea
            ref={textareaRef}
            className="chat__input"
            value={displayValue}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={isListening ? 'Listening...' : placeholder}
            disabled={disabled}
            rows={1}
          />
          
          {voiceSupported && (
            <button
              type="button"
              className={`chat__voice-btn ${isListening ? 'chat__voice-btn--recording' : ''}`}
              onClick={toggleVoice}
              disabled={disabled}
              title={isListening ? 'Stop recording' : 'Start voice input'}
            >
              {isListening ? '⏹' : '🎤'}
            </button>
          )}
        </div>
        
        <button
          type="button"
          className="chat__send-btn"
          onClick={handleSubmit}
          disabled={disabled || !displayValue.trim()}
          title="Send message"
        >
          ➤
        </button>
      </div>
    </div>
  );
};
