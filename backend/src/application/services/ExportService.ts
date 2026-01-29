import { 
  IExportService, 
  SlackBlock, 
  ExportFormat, 
  ExportOptions 
} from '../../domain/interfaces/IExportService.js';
import { Story, storyToMarkdown } from '../../domain/entities/Story.js';

/**
 * Export service implementation
 * Handles converting stories to various formats
 */
export class ExportService implements IExportService {
  
  toMarkdown(story: Story, options?: ExportOptions): string {
    let markdown = storyToMarkdown(story);

    if (options?.includeMetadata) {
      markdown = `---
id: ${story.id}
session_id: ${story.sessionId}
created_at: ${story.createdAt.toISOString()}
updated_at: ${story.updatedAt.toISOString()}
---

${markdown}`;
    }

    return markdown;
  }

  toJSON(story: Story, options?: ExportOptions): string {
    const exportData: Record<string, unknown> = {
      title: story.title,
      contributor: story.contributor,
      problem: story.problem,
      solution: story.solution,
      barriers: story.barriers,
      resolution: story.resolution,
      metrics: story.metrics,
      takeaways: story.takeaways,
      tags: story.tags
    };

    if (options?.includeMetadata) {
      exportData.id = story.id;
      exportData.sessionId = story.sessionId;
      exportData.createdAt = story.createdAt.toISOString();
      exportData.updatedAt = story.updatedAt.toISOString();
    }

    return JSON.stringify(exportData, null, 2);
  }

  toHTML(story: Story, options?: ExportOptions): string {
    const styles = `
      <style>
        .success-story { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 800px; margin: 0 auto; padding: 2rem; }
        .success-story h1 { color: #1a1a1a; border-bottom: 2px solid #0066cc; padding-bottom: 0.5rem; }
        .success-story h2 { color: #333; margin-top: 2rem; }
        .success-story .meta { color: #666; font-size: 0.9rem; margin-bottom: 2rem; }
        .success-story .section { margin-bottom: 1.5rem; }
        .success-story .section-content { background: #f8f9fa; padding: 1rem; border-radius: 8px; }
        .success-story .metrics { background: #e8f4f8; }
        .success-story .takeaways { background: #f0f8e8; }
        .success-story ul { margin: 0; padding-left: 1.5rem; }
        .success-story .tags { margin-top: 2rem; }
        .success-story .tag { display: inline-block; background: #e0e0e0; padding: 0.25rem 0.75rem; border-radius: 16px; margin-right: 0.5rem; font-size: 0.85rem; }
      </style>
    `;

    const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${this.escapeHtml(story.title)}</title>
  ${styles}
</head>
<body>
  <article class="success-story">
    <h1>${this.escapeHtml(story.title)}</h1>
    
    <div class="meta">
      <strong>Contributor:</strong> ${this.escapeHtml(story.contributor.name)}
      ${story.contributor.team ? ` • <strong>Team:</strong> ${this.escapeHtml(story.contributor.team)}` : ''}
      • <strong>Date:</strong> ${story.createdAt.toLocaleDateString()}
    </div>

    <div class="section">
      <h2>The Challenge</h2>
      <div class="section-content">
        <p>${this.escapeHtml(story.problem.summary)}</p>
        ${story.problem.details ? `<p><em>${this.escapeHtml(story.problem.details)}</em></p>` : ''}
      </div>
    </div>

    <div class="section">
      <h2>The Solution</h2>
      <div class="section-content">
        <p>${this.escapeHtml(story.solution.summary)}</p>
        ${story.solution.details ? `<p><em>${this.escapeHtml(story.solution.details)}</em></p>` : ''}
      </div>
    </div>

    <div class="section">
      <h2>Obstacles Overcome</h2>
      <div class="section-content">
        <p>${this.escapeHtml(story.barriers.summary)}</p>
        ${story.barriers.details ? `<p><em>${this.escapeHtml(story.barriers.details)}</em></p>` : ''}
      </div>
    </div>

    <div class="section">
      <h2>Results & Impact</h2>
      <div class="section-content">
        <p>${this.escapeHtml(story.resolution.summary)}</p>
      </div>
    </div>

    ${story.metrics.length > 0 ? `
    <div class="section">
      <h2>Key Metrics</h2>
      <div class="section-content metrics">
        <ul>
          ${story.metrics.map(m => `<li>${this.escapeHtml(m.description)}</li>`).join('\n          ')}
        </ul>
      </div>
    </div>
    ` : ''}

    ${story.takeaways.length > 0 ? `
    <div class="section">
      <h2>Key Takeaways</h2>
      <div class="section-content takeaways">
        <ul>
          ${story.takeaways.map(t => `<li>${this.escapeHtml(t)}</li>`).join('\n          ')}
        </ul>
      </div>
    </div>
    ` : ''}

    ${story.tags.length > 0 ? `
    <div class="tags">
      ${story.tags.map(t => `<span class="tag">${this.escapeHtml(t)}</span>`).join('\n      ')}
    </div>
    ` : ''}
  </article>
</body>
</html>`;

    return html;
  }

  toSlack(story: Story, options?: ExportOptions): SlackBlock[] {
    const blocks: SlackBlock[] = [
      {
        type: 'header',
        text: {
          type: 'plain_text',
          text: `🎉 ${story.title}`,
          emoji: true
        }
      },
      {
        type: 'context',
        elements: [
          {
            type: 'mrkdwn',
            text: `*Contributor:* ${story.contributor.name}${story.contributor.team ? ` (${story.contributor.team})` : ''} • ${story.createdAt.toLocaleDateString()}`
          }
        ]
      },
      {
        type: 'divider'
      },
      {
        type: 'section',
        text: {
          type: 'mrkdwn',
          text: `*🎯 The Challenge*\n${story.problem.summary}`
        }
      },
      {
        type: 'section',
        text: {
          type: 'mrkdwn',
          text: `*💡 The Solution*\n${story.solution.summary}`
        }
      },
      {
        type: 'section',
        text: {
          type: 'mrkdwn',
          text: `*🧗 Obstacles Overcome*\n${story.barriers.summary}`
        }
      },
      {
        type: 'section',
        text: {
          type: 'mrkdwn',
          text: `*🏆 Results*\n${story.resolution.summary}`
        }
      }
    ];

    if (story.metrics.length > 0) {
      blocks.push({
        type: 'section',
        text: {
          type: 'mrkdwn',
          text: `*📊 Key Metrics*\n${story.metrics.map(m => `• ${m.description}`).join('\n')}`
        }
      });
    }

    if (story.tags.length > 0) {
      blocks.push({
        type: 'context',
        elements: [
          {
            type: 'mrkdwn',
            text: `*Tags:* ${story.tags.map(t => `\`${t}\``).join(' ')}`
          }
        ]
      });
    }

    return blocks;
  }

  export(story: Story, format: ExportFormat, options?: ExportOptions): string | SlackBlock[] {
    switch (format) {
      case 'markdown':
        return this.toMarkdown(story, options);
      case 'json':
        return this.toJSON(story, options);
      case 'html':
        return this.toHTML(story, options);
      case 'slack':
        return this.toSlack(story, options);
      default:
        throw new Error(`Unsupported export format: ${format}`);
    }
  }

  private escapeHtml(text: string): string {
    const htmlEntities: Record<string, string> = {
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;'
    };
    return text.replace(/[&<>"']/g, char => htmlEntities[char]);
  }
}
