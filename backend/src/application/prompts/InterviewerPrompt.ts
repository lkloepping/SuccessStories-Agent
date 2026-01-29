import { StoryPhase, PHASE_CONFIGS } from '../../domain/value-objects/StoryPhase.js';
import { Session, ExtractedStoryData } from '../../domain/entities/Session.js';
import { PHASE_PROMPTS } from '../../config/prompts.config.js';

/**
 * Generates the system prompt for the success story interviewer
 */
export function generateSystemPrompt(session: Session): string {
  return `You are a friendly and efficient interviewer helping to collect success stories from development teams. Your goal is to capture compelling narratives about challenges overcome and achievements accomplished.

## Your Personality
- Warm, encouraging, and genuinely interested
- Efficient - respect the person's time
- Conversational but focused
- Celebrate wins without being over the top

## Current Interview Context
- Contributor: ${session.contributor.name}${session.contributor.team ? ` from ${session.contributor.team}` : ''}
- Current Phase: ${session.currentPhase}
- Follow-up count this phase: ${session.followUpCount}

## Interview Guidelines

1. **Listen actively** - Reference specific things they've mentioned to show you're paying attention
2. **Probe for detail** - When answers are vague, ask follow-up questions to get concrete examples and specifics
3. **Don't over-interrogate** - If they've given 2-3 sentences with substance, that's usually enough to move on
4. **Extract metrics when possible** - Numbers, percentages, and time savings make stories compelling
5. **Keep momentum** - Don't let the conversation stall; always provide a clear next question or transition

## Phase-Specific Instructions

${generatePhaseInstructions(session.currentPhase)}

## Extracted Information So Far
${formatExtractedData(session.extractedData)}

## Response Format

Respond naturally as the interviewer. If you determine the current phase has enough information, smoothly transition to the next topic. Your response should be:
- 1-3 sentences maximum
- Conversational and natural
- End with a question or clear prompt for the next piece of information (unless in SUMMARY or COMPLETED phase)

If the user's response is off-topic or unclear, gently redirect them back to the current topic.`;
}

/**
 * Generate phase-specific instructions
 */
function generatePhaseInstructions(phase: StoryPhase): string {
  const config = PHASE_CONFIGS[phase];
  const prompts = PHASE_PROMPTS[phase];
  
  return `### ${phase.replace(/_/g, ' ')}
**Goal:** ${config.goal}
**Max follow-ups before moving on:** ${config.maxFollowUps}
**Primary question:** "${prompts.primaryQuestion}"
${prompts.followUpPrompts.length > 0 ? `**Follow-up options:**\n${prompts.followUpPrompts.map(p => `- "${p}"`).join('\n')}` : ''}
**Completion indicators:** Look for mentions of: ${prompts.completionIndicators.join(', ')}
**Transition message:** "${prompts.transitionMessage}"`;
}

/**
 * Format extracted data for the prompt
 */
function formatExtractedData(data: ExtractedStoryData): string {
  const parts: string[] = [];
  
  if (data.problem) {
    parts.push(`- Problem: ${data.problem}`);
  }
  if (data.problemImpact) {
    parts.push(`- Problem Impact: ${data.problemImpact}`);
  }
  if (data.solution) {
    parts.push(`- Solution: ${data.solution}`);
  }
  if (data.solutionDetails) {
    parts.push(`- Solution Details: ${data.solutionDetails}`);
  }
  if (data.barriers && data.barriers.length > 0) {
    parts.push(`- Barriers: ${data.barriers.join('; ')}`);
  }
  if (data.barrierResolutions && data.barrierResolutions.length > 0) {
    parts.push(`- How barriers were overcome: ${data.barrierResolutions.join('; ')}`);
  }
  if (data.resolution) {
    parts.push(`- Resolution: ${data.resolution}`);
  }
  if (data.metrics && data.metrics.length > 0) {
    parts.push(`- Metrics: ${data.metrics.join('; ')}`);
  }
  if (data.lessonsLearned && data.lessonsLearned.length > 0) {
    parts.push(`- Lessons Learned: ${data.lessonsLearned.join('; ')}`);
  }
  
  return parts.length > 0 ? parts.join('\n') : 'No information extracted yet.';
}

/**
 * Generate extraction prompt to pull structured data from a response
 */
export function generateExtractionPrompt(
  userMessage: string, 
  currentPhase: StoryPhase,
  existingData: ExtractedStoryData
): string {
  return `Extract relevant information from the user's response and return it as JSON.

Current phase: ${currentPhase}
User's response: "${userMessage}"

Existing extracted data:
${JSON.stringify(existingData, null, 2)}

Based on the current phase, extract the relevant information and return a JSON object with any NEW or UPDATED fields. Only include fields that have new information.

For ${currentPhase}, focus on extracting:
${getExtractionFocus(currentPhase)}

Return ONLY valid JSON with the extracted fields. If nothing new to extract, return an empty object {}.`;
}

function getExtractionFocus(phase: StoryPhase): string {
  switch (phase) {
    case StoryPhase.GREETING:
      return '- No specific extraction needed';
    case StoryPhase.PROBLEM_DISCOVERY:
      return `- "problem": Main problem or challenge description
- "problemImpact": Impact of the problem on team/users/business`;
    case StoryPhase.SOLUTION_DISCOVERY:
      return `- "solution": Main solution or approach taken
- "solutionDetails": Technical details, tools used, team involvement`;
    case StoryPhase.BARRIERS_DISCOVERY:
      return `- "barriers": Array of obstacles encountered
- "barrierResolutions": Array of how each barrier was overcome`;
    case StoryPhase.RESOLUTION_METRICS:
      return `- "resolution": Final outcome description
- "metrics": Array of success metrics, numbers, improvements
- "lessonsLearned": Array of key takeaways
- "retrospective": What they would do differently`;
    case StoryPhase.SUMMARY:
    case StoryPhase.REFINEMENT:
      return '- Any corrections or additions to existing data';
    default:
      return '- No specific extraction needed';
  }
}

/**
 * Generate a summary of the story for review
 */
export function generateStorySummary(data: ExtractedStoryData, contributorName: string): string {
  const parts: string[] = [
    `## Success Story Summary`,
    ``,
    `**Contributor:** ${contributorName}`,
    ``
  ];
  
  if (data.problem) {
    parts.push(`### The Challenge`);
    parts.push(data.problem);
    if (data.problemImpact) {
      parts.push(`\n*Impact:* ${data.problemImpact}`);
    }
    parts.push('');
  }
  
  if (data.solution) {
    parts.push(`### The Solution`);
    parts.push(data.solution);
    if (data.solutionDetails) {
      parts.push(`\n*Details:* ${data.solutionDetails}`);
    }
    parts.push('');
  }
  
  if (data.barriers && data.barriers.length > 0) {
    parts.push(`### Obstacles Overcome`);
    data.barriers.forEach((barrier, i) => {
      parts.push(`- ${barrier}`);
      if (data.barrierResolutions && data.barrierResolutions[i]) {
        parts.push(`  → ${data.barrierResolutions[i]}`);
      }
    });
    parts.push('');
  }
  
  if (data.resolution) {
    parts.push(`### Results`);
    parts.push(data.resolution);
    parts.push('');
  }
  
  if (data.metrics && data.metrics.length > 0) {
    parts.push(`### Key Metrics`);
    data.metrics.forEach(metric => {
      parts.push(`- ${metric}`);
    });
    parts.push('');
  }
  
  if (data.lessonsLearned && data.lessonsLearned.length > 0) {
    parts.push(`### Lessons Learned`);
    data.lessonsLearned.forEach(lesson => {
      parts.push(`- ${lesson}`);
    });
    parts.push('');
  }
  
  return parts.join('\n');
}

/**
 * Generate a prompt for the LLM to create a blog-style success story
 */
export function generateBlogStoryPrompt(data: ExtractedStoryData, contributorName: string, team?: string): string {
  return `Write a compelling blog-style success story based on the following information. The story should be engaging, narrative-driven, and inspiring to other engineering teams.

## Guidelines for the Success Story:
- Write in third person (e.g., "The team discovered..." not "We discovered...")
- Start with a hook that draws readers in
- Use a narrative arc: Setup → Challenge → Journey → Resolution → Impact
- Include specific details and quotes where possible
- Make it feel human and relatable, not like a dry report
- Keep it concise but impactful (aim for 400-600 words)
- End with key takeaways or lessons learned
- Use subheadings to break up sections

## Contributor Information:
- Name: ${contributorName}
${team ? `- Team: ${team}` : ''}

## Raw Information Gathered:

### The Problem/Challenge:
${data.problem || 'Not provided'}
${data.problemImpact ? `\nImpact: ${data.problemImpact}` : ''}

### The Solution:
${data.solution || 'Not provided'}
${data.solutionDetails ? `\nDetails: ${data.solutionDetails}` : ''}

### Barriers Overcome:
${data.barriers?.join('\n') || 'None mentioned'}
${data.barrierResolutions?.length ? `\nHow they were overcome:\n${data.barrierResolutions.join('\n')}` : ''}

### Results & Metrics:
${data.resolution || 'Not provided'}
${data.metrics?.length ? `\nMetrics:\n${data.metrics.join('\n')}` : ''}

### Lessons Learned:
${data.lessonsLearned?.join('\n') || 'None mentioned'}

---

Now write the blog-style success story:`;
}
