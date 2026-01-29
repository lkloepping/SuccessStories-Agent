import { SuccessMetric, MetricType } from '../value-objects/SuccessMetric.js';
import { ContributorInfo, ExtractedStoryData } from './Session.js';

/**
 * Represents a completed success story
 */
export interface Story {
  /** Unique story identifier */
  id: string;
  
  /** Story title (auto-generated or provided) */
  title: string;
  
  /** Information about the contributor */
  contributor: ContributorInfo;
  
  /** The problem or challenge that was faced */
  problem: StorySection;
  
  /** The solution that was implemented */
  solution: StorySection;
  
  /** Barriers and challenges overcome */
  barriers: StorySection;
  
  /** Resolution and outcomes */
  resolution: StorySection;
  
  /** Success metrics and indicators */
  metrics: SuccessMetric[];
  
  /** Key takeaways and lessons learned */
  takeaways: string[];
  
  /** Tags for categorization */
  tags: string[];
  
  /** Story timestamps */
  createdAt: Date;
  updatedAt: Date;
  
  /** Original session ID this story came from */
  sessionId: string;
}

/**
 * A section of the story with summary and details
 */
export interface StorySection {
  /** Brief summary of this section */
  summary: string;
  
  /** Detailed description */
  details: string;
}

/**
 * Creates a story from extracted session data
 */
export function createStoryFromSession(
  id: string,
  sessionId: string,
  contributor: ContributorInfo,
  extractedData: ExtractedStoryData,
  title?: string
): Story {
  return {
    id,
    title: title || generateTitle(extractedData),
    contributor,
    problem: {
      summary: extractedData.problem || 'No problem description provided',
      details: extractedData.problemImpact || ''
    },
    solution: {
      summary: extractedData.solution || 'No solution description provided',
      details: extractedData.solutionDetails || ''
    },
    barriers: {
      summary: extractedData.barriers?.join('; ') || 'No barriers mentioned',
      details: extractedData.barrierResolutions?.join('\n') || ''
    },
    resolution: {
      summary: extractedData.resolution || 'No resolution provided',
      details: extractedData.retrospective || ''
    },
    metrics: parseMetrics(extractedData.metrics || []),
    takeaways: extractedData.lessonsLearned || [],
    tags: generateTags(extractedData),
    createdAt: new Date(),
    updatedAt: new Date(),
    sessionId
  };
}

/**
 * Generates a title from the extracted data
 */
function generateTitle(data: ExtractedStoryData): string {
  if (data.problem) {
    // Take first sentence or first 50 chars
    const firstSentence = data.problem.split('.')[0];
    if (firstSentence.length <= 60) {
      return firstSentence;
    }
    return data.problem.substring(0, 57) + '...';
  }
  return 'Untitled Success Story';
}

/**
 * Parses metric strings into structured SuccessMetric objects
 */
function parseMetrics(metricStrings: string[]): SuccessMetric[] {
  return metricStrings.map(str => ({
    type: MetricType.OTHER,
    description: str
  }));
}

/**
 * Generates tags based on extracted data content
 */
function generateTags(data: ExtractedStoryData): string[] {
  const tags: string[] = [];
  
  // Add tags based on content analysis
  const content = [
    data.problem,
    data.solution,
    data.resolution
  ].filter(Boolean).join(' ').toLowerCase();
  
  if (content.includes('performance') || content.includes('speed') || content.includes('fast')) {
    tags.push('performance');
  }
  if (content.includes('automat') || content.includes('ci/cd') || content.includes('pipeline')) {
    tags.push('automation');
  }
  if (content.includes('scale') || content.includes('growth') || content.includes('load')) {
    tags.push('scalability');
  }
  if (content.includes('security') || content.includes('vulnerab') || content.includes('auth')) {
    tags.push('security');
  }
  if (content.includes('cost') || content.includes('budget') || content.includes('saving')) {
    tags.push('cost-optimization');
  }
  if (content.includes('user experience') || content.includes('ux') || content.includes('usability')) {
    tags.push('ux');
  }
  if (content.includes('refactor') || content.includes('technical debt') || content.includes('legacy')) {
    tags.push('refactoring');
  }
  if (content.includes('integrat') || content.includes('api') || content.includes('connect')) {
    tags.push('integration');
  }
  
  return tags;
}

/**
 * Converts a story to markdown format (blog-style)
 */
export function storyToMarkdown(story: Story): string {
  const lines: string[] = [
    `# ${story.title}`,
    '',
    `*By ${story.contributor.name}${story.contributor.team ? `, ${story.contributor.team}` : ''} · ${story.createdAt.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}*`,
    '',
    '---',
    '',
  ];

  // The Challenge section - narrative style
  lines.push('## The Challenge');
  lines.push('');
  lines.push(story.problem.summary);
  if (story.problem.details) {
    lines.push('');
    lines.push(story.problem.details);
  }
  lines.push('');

  // The Solution section - narrative style
  lines.push('## The Solution');
  lines.push('');
  lines.push(story.solution.summary);
  if (story.solution.details) {
    lines.push('');
    lines.push(story.solution.details);
  }
  lines.push('');

  // Obstacles section - if there's meaningful content
  if (story.barriers.summary && story.barriers.summary !== 'No barriers mentioned') {
    lines.push('## Overcoming Obstacles');
    lines.push('');
    lines.push(story.barriers.summary);
    if (story.barriers.details) {
      lines.push('');
      lines.push(story.barriers.details);
    }
    lines.push('');
  }

  // Results section
  lines.push('## The Results');
  lines.push('');
  lines.push(story.resolution.summary);
  lines.push('');

  // Metrics as highlights
  if (story.metrics.length > 0) {
    lines.push('### Impact Highlights');
    lines.push('');
    story.metrics.forEach(metric => {
      lines.push(`> 📊 ${metric.description}`);
    });
    lines.push('');
  }

  // Takeaways as a conclusion
  if (story.takeaways.length > 0) {
    lines.push('## Key Takeaways');
    lines.push('');
    story.takeaways.forEach((takeaway, i) => {
      lines.push(`${i + 1}. ${takeaway}`);
    });
    lines.push('');
  }

  // Tags at the bottom
  if (story.tags.length > 0) {
    lines.push('---');
    lines.push('');
    lines.push(`**Topics:** ${story.tags.map(t => `#${t}`).join(' ')}`);
  }

  return lines.join('\n');
}
