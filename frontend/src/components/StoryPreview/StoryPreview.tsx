import React, { useState, useEffect } from 'react';
import { storiesApi, Story } from '../../api/client';

interface StoryPreviewProps {
  storyId: string;
  onClose: () => void;
  onStartNew: () => void;
}

export const StoryPreview: React.FC<StoryPreviewProps> = ({
  storyId,
  onClose,
  onStartNew,
}) => {
  const [story, setStory] = useState<Story | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [exporting, setExporting] = useState(false);

  useEffect(() => {
    async function fetchStory() {
      try {
        const data = await storiesApi.getStory(storyId);
        setStory(data);
      } catch (err) {
        setError('Failed to load story');
      } finally {
        setLoading(false);
      }
    }
    fetchStory();
  }, [storyId]);

  const handleExport = async (format: 'markdown' | 'json' | 'html') => {
    if (!story) return;
    
    setExporting(true);
    try {
      const content = await storiesApi.exportStory(storyId, format);
      
      // Create download
      const blob = new Blob([content], { 
        type: format === 'json' ? 'application/json' : 
              format === 'html' ? 'text/html' : 'text/markdown' 
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${story.title.replace(/[^a-z0-9]/gi, '_')}.${format === 'markdown' ? 'md' : format}`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error('Export failed:', err);
    } finally {
      setExporting(false);
    }
  };

  if (loading) {
    return (
      <div className="story-preview">
        <div className="loading">
          <div className="loading__spinner" />
        </div>
      </div>
    );
  }

  if (error || !story) {
    return (
      <div className="story-preview">
        <p style={{ color: 'var(--color-error)' }}>{error || 'Story not found'}</p>
        <button className="btn btn--secondary" onClick={onClose}>
          Go back
        </button>
      </div>
    );
  }

  return (
    <div className="story-preview">
      <div className="story-preview__header">
        <div>
          <h1 className="story-preview__title">{story.title}</h1>
          <div className="story-preview__meta">
            <span>By {story.contributor.name}</span>
            {story.contributor.team && <span> • {story.contributor.team}</span>}
            <span> • {new Date(story.createdAt).toLocaleDateString()}</span>
          </div>
        </div>
        <div className="story-preview__actions">
          <button 
            className="btn btn--secondary" 
            onClick={() => handleExport('markdown')}
            disabled={exporting}
          >
            📄 Export MD
          </button>
          <button 
            className="btn btn--secondary" 
            onClick={() => handleExport('json')}
            disabled={exporting}
          >
            📋 Export JSON
          </button>
          <button className="btn btn--primary" onClick={onStartNew}>
            + New Story
          </button>
        </div>
      </div>

      <div className="story-preview__section">
        <h2 className="story-preview__section-title">
          🎯 The Challenge
        </h2>
        <div className="story-preview__section-content">
          <p>{story.problem.summary}</p>
          {story.problem.details && (
            <p style={{ marginTop: 'var(--space-sm)', color: 'var(--color-text-secondary)' }}>
              {story.problem.details}
            </p>
          )}
        </div>
      </div>

      <div className="story-preview__section">
        <h2 className="story-preview__section-title">
          💡 The Solution
        </h2>
        <div className="story-preview__section-content">
          <p>{story.solution.summary}</p>
          {story.solution.details && (
            <p style={{ marginTop: 'var(--space-sm)', color: 'var(--color-text-secondary)' }}>
              {story.solution.details}
            </p>
          )}
        </div>
      </div>

      <div className="story-preview__section">
        <h2 className="story-preview__section-title">
          🧗 Obstacles Overcome
        </h2>
        <div className="story-preview__section-content">
          <p>{story.barriers.summary}</p>
          {story.barriers.details && (
            <p style={{ marginTop: 'var(--space-sm)', color: 'var(--color-text-secondary)' }}>
              {story.barriers.details}
            </p>
          )}
        </div>
      </div>

      <div className="story-preview__section">
        <h2 className="story-preview__section-title">
          🏆 Results & Impact
        </h2>
        <div className="story-preview__section-content">
          <p>{story.resolution.summary}</p>
        </div>
      </div>

      {story.metrics.length > 0 && (
        <div className="story-preview__section">
          <h2 className="story-preview__section-title">
            📊 Key Metrics
          </h2>
          <div className="story-preview__section-content">
            <ul>
              {story.metrics.map((metric, i) => (
                <li key={i}>{metric.description}</li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {story.takeaways.length > 0 && (
        <div className="story-preview__section">
          <h2 className="story-preview__section-title">
            💭 Key Takeaways
          </h2>
          <div className="story-preview__section-content">
            <ul>
              {story.takeaways.map((takeaway, i) => (
                <li key={i}>{takeaway}</li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {story.tags.length > 0 && (
        <div className="story-preview__section">
          <div className="story-preview__tags">
            {story.tags.map((tag) => (
              <span key={tag} className="story-preview__tag">
                {tag}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
