import { StoryPhase } from '../domain/value-objects/StoryPhase.js';

/**
 * Configuration for interview prompts and behavior
 */

export interface PhasePromptConfig {
  /** Primary question for this phase */
  primaryQuestion: string;
  
  /** Follow-up prompts when more detail is needed */
  followUpPrompts: string[];
  
  /** Transition message when moving to next phase */
  transitionMessage: string;
  
  /** Keywords that indicate sufficient detail */
  completionIndicators: string[];
}

export const PHASE_PROMPTS: Record<StoryPhase, PhasePromptConfig> = {
  [StoryPhase.GREETING]: {
    primaryQuestion: "Hi! I'm here to help capture your success story. This will only take a few minutes, and you can speak naturally or type - whatever's easier. Let's start with a quick introduction. What project or initiative would you like to tell me about today?",
    followUpPrompts: [],
    transitionMessage: "Great, thanks for sharing that context!",
    completionIndicators: ['project', 'working on', 'team', 'initiative', 'feature']
  },
  
  [StoryPhase.PROBLEM_DISCOVERY]: {
    primaryQuestion: "What was the problem or challenge you were trying to solve? What was the situation before you started?",
    followUpPrompts: [
      "Can you tell me more about the impact of this problem? How was it affecting the team or users?",
      "What made this problem particularly challenging or important to solve?",
      "Were there any previous attempts to address this? What didn't work?"
    ],
    transitionMessage: "I have a good picture of the challenge. Now let's talk about your solution.",
    completionIndicators: ['because', 'impact', 'affected', 'caused', 'resulted', 'problem was', 'challenge was', 'issue']
  },
  
  [StoryPhase.SOLUTION_DISCOVERY]: {
    primaryQuestion: "Walk me through the solution you implemented. What approach did you take?",
    followUpPrompts: [
      "What technologies or tools did you use? Any interesting technical decisions?",
      "How did you arrive at this particular solution? Were there alternatives considered?",
      "Who else was involved and what were their contributions?"
    ],
    transitionMessage: "Excellent solution! I'm curious about any obstacles you faced along the way.",
    completionIndicators: ['built', 'implemented', 'created', 'developed', 'designed', 'used', 'approach', 'solution']
  },
  
  [StoryPhase.BARRIERS_DISCOVERY]: {
    primaryQuestion: "What obstacles or challenges did you encounter while implementing the solution? How did you overcome them?",
    followUpPrompts: [
      "Were there any technical challenges that were particularly tricky?",
      "Did you face any organizational or process-related hurdles?",
      "What did you learn from overcoming these challenges?"
    ],
    transitionMessage: "It's impressive how you navigated those challenges. Let's capture the results.",
    completionIndicators: ['overcame', 'solved', 'fixed', 'resolved', 'managed', 'handled', 'figured out', 'worked around']
  },
  
  [StoryPhase.RESOLUTION_METRICS]: {
    primaryQuestion: "What were the results? Can you share any metrics, improvements, or indicators of success?",
    followUpPrompts: [
      "Are there any specific numbers you can share - time saved, performance improvements, user feedback?",
      "How did stakeholders or users respond to the changes?",
      "What would you do differently if you were starting over?"
    ],
    transitionMessage: "Those are great outcomes! Let me put together a summary of your story.",
    completionIndicators: ['improved', 'reduced', 'increased', 'saved', 'faster', 'better', 'percent', '%', 'users', 'feedback']
  },
  
  [StoryPhase.SUMMARY]: {
    primaryQuestion: "Here's a summary of your success story. Does this capture everything accurately? Let me know if you'd like any changes.",
    followUpPrompts: [],
    transitionMessage: "Perfect! Your success story has been saved.",
    completionIndicators: ['looks good', 'accurate', 'correct', 'yes', 'approve', 'good', 'perfect', 'great']
  },
  
  [StoryPhase.REFINEMENT]: {
    primaryQuestion: "I'll update the story based on your feedback. What would you like me to change?",
    followUpPrompts: [
      "Got it. Any other changes you'd like to make?",
      "Is there anything else that needs adjustment?"
    ],
    transitionMessage: "I've updated the summary. Here's the revised version.",
    completionIndicators: ['done', 'that\'s it', 'no more', 'looks good now', 'perfect']
  },
  
  [StoryPhase.COMPLETED]: {
    primaryQuestion: "Thank you for sharing your success story! It's been saved and will help inspire others on the team.",
    followUpPrompts: [],
    transitionMessage: "",
    completionIndicators: []
  }
};

/**
 * Get the prompt configuration for a phase
 */
export function getPhasePrompt(phase: StoryPhase): PhasePromptConfig {
  return PHASE_PROMPTS[phase];
}
