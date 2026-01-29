import React from 'react';

interface VoiceButtonProps {
  isListening: boolean;
  isSupported: boolean;
  onClick: () => void;
  disabled?: boolean;
}

export const VoiceButton: React.FC<VoiceButtonProps> = ({
  isListening,
  isSupported,
  onClick,
  disabled = false,
}) => {
  if (!isSupported) {
    return null;
  }

  return (
    <button
      type="button"
      className={`btn btn--icon ${isListening ? 'btn--recording' : ''}`}
      onClick={onClick}
      disabled={disabled}
      title={isListening ? 'Stop recording' : 'Start voice input'}
      style={{
        background: isListening ? 'var(--color-error)' : 'var(--color-bg-elevated)',
        color: isListening ? 'white' : 'var(--color-text-secondary)',
        animation: isListening ? 'pulse 1.5s ease-in-out infinite' : 'none',
      }}
    >
      {isListening ? (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
          <rect x="6" y="6" width="12" height="12" rx="2" />
        </svg>
      ) : (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
          <path d="M12 14c1.66 0 3-1.34 3-3V5c0-1.66-1.34-3-3-3S9 3.34 9 5v6c0 1.66 1.34 3 3 3z" />
          <path d="M17 11c0 2.76-2.24 5-5 5s-5-2.24-5-5H5c0 3.53 2.61 6.43 6 6.92V21h2v-3.08c3.39-.49 6-3.39 6-6.92h-2z" />
        </svg>
      )}
    </button>
  );
};
