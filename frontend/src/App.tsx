import React, { useState, useCallback } from 'react';
import { ChatWindow, ChatInput } from './components/Chat';
import { StoryPreview } from './components/StoryPreview';
import { useConversation } from './hooks/useConversation';
import { Contributor } from './api/client';

type AppView = 'onboarding' | 'chat' | 'preview';

function App() {
  const [view, setView] = useState<AppView>('onboarding');
  const [contributor, setContributor] = useState<Contributor>({ name: '' });
  
  const conversation = useConversation();

  const handleStartSession = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!contributor.name.trim()) return;

    try {
      await conversation.startSession(contributor);
      setView('chat');
    } catch (error) {
      console.error('Failed to start session:', error);
    }
  };

  const handleSendMessage = useCallback(async (
    content: string, 
    isVoiceTranscription: boolean
  ) => {
    try {
      const response = await conversation.sendMessage(content, isVoiceTranscription);
      
      // If the conversation is complete, optionally switch to preview
      if (response.isComplete && response.storyId) {
        // Stay on chat to show completion message, user can navigate to preview
      }
    } catch (error) {
      console.error('Failed to send message:', error);
    }
  }, [conversation]);

  const handleActionClick = useCallback(async (action: string) => {
    switch (action) {
      case 'approve':
        try {
          const result = await conversation.completeSession(true);
          if (result.storyId) {
            setView('preview');
          }
        } catch (error) {
          console.error('Failed to complete session:', error);
        }
        break;
      
      case 'request_changes':
        // The user will type their feedback
        break;
      
      case 'view_story':
        if (conversation.storyId) {
          setView('preview');
        }
        break;
      
      case 'start_new':
        handleStartNew();
        break;
      
      case 'skip_to_summary':
        // Send a message to trigger summary
        await handleSendMessage(
          "That's all I have to share. Can you summarize what we discussed?",
          false
        );
        break;
    }
  }, [conversation, handleSendMessage]);

  const handleStartNew = useCallback(() => {
    conversation.reset();
    setContributor({ name: '' });
    setView('onboarding');
  }, [conversation]);

  return (
    <div className="app">
      {/* Header */}
      <header className="header">
        <div className="header__logo">
          <div className="header__icon">🌟</div>
          <div>
            <div className="header__title">Success Stories</div>
            <div className="header__subtitle">Capture your team's wins</div>
          </div>
        </div>
        
        {view !== 'onboarding' && (
          <button 
            className="btn btn--secondary" 
            onClick={handleStartNew}
          >
            New Story
          </button>
        )}
      </header>

      {/* Progress bar */}
      {view === 'chat' && (
        <div className="progress-bar">
          <div 
            className="progress-bar__fill" 
            style={{ width: `${conversation.progress}%` }} 
          />
        </div>
      )}

      {/* Error display */}
      {conversation.error && (
        <div style={{
          padding: 'var(--space-sm) var(--space-md)',
          background: 'var(--color-error)',
          color: 'white',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center'
        }}>
          <span>{conversation.error}</span>
          <button 
            onClick={conversation.clearError}
            style={{ background: 'none', color: 'white', padding: '4px 8px' }}
          >
            ✕
          </button>
        </div>
      )}

      {/* Main content */}
      {view === 'onboarding' && (
        <div className="onboarding">
          <div className="onboarding__icon">🏆</div>
          <h1 className="onboarding__title">Share Your Success Story</h1>
          <p className="onboarding__description">
            Let's capture your team's achievements. This quick conversation will 
            help document the challenges you overcame and the impact you made.
          </p>
          
          <form className="onboarding__form" onSubmit={handleStartSession}>
            <div className="form-group">
              <label htmlFor="name">Your Name *</label>
              <input
                id="name"
                type="text"
                value={contributor.name}
                onChange={(e) => setContributor(prev => ({ ...prev, name: e.target.value }))}
                placeholder="Enter your name"
                required
              />
            </div>
            
            <div className="form-group">
              <label htmlFor="team">Team (optional)</label>
              <input
                id="team"
                type="text"
                value={contributor.team || ''}
                onChange={(e) => setContributor(prev => ({ ...prev, team: e.target.value }))}
                placeholder="e.g., Platform Engineering"
              />
            </div>
            
            <div className="form-group">
              <label htmlFor="email">Email (optional)</label>
              <input
                id="email"
                type="email"
                value={contributor.email || ''}
                onChange={(e) => setContributor(prev => ({ ...prev, email: e.target.value }))}
                placeholder="your.email@company.com"
              />
            </div>
            
            <button 
              type="submit" 
              className="btn btn--primary"
              disabled={!contributor.name.trim() || conversation.isLoading}
            >
              {conversation.isLoading ? 'Starting...' : "Let's Go! →"}
            </button>
          </form>
        </div>
      )}

      {view === 'chat' && (
        <>
          <ChatWindow
            messages={conversation.messages}
            currentPhase={conversation.currentPhase}
            isLoading={conversation.isLoading}
            suggestedActions={conversation.suggestedActions}
            onActionClick={handleActionClick}
          />
          <ChatInput
            onSend={handleSendMessage}
            disabled={conversation.isLoading || conversation.isComplete}
            placeholder={
              conversation.isComplete 
                ? 'Story complete! Click "View story" to see the result.'
                : 'Type your response or click the mic to speak...'
            }
          />
        </>
      )}

      {view === 'preview' && conversation.storyId && (
        <StoryPreview
          storyId={conversation.storyId}
          onClose={() => setView('chat')}
          onStartNew={handleStartNew}
        />
      )}
    </div>
  );
}

export default App;
