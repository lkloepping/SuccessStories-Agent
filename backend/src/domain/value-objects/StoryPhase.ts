/**
 * Represents the current phase in the success story interview process.
 * Each phase has specific goals and questions to guide the conversation.
 */
export enum StoryPhase {
  /** Initial greeting and context setting */
  GREETING = 'GREETING',
  
  /** Understanding the problem or challenge faced */
  PROBLEM_DISCOVERY = 'PROBLEM_DISCOVERY',
  
  /** Learning about the solution implemented */
  SOLUTION_DISCOVERY = 'SOLUTION_DISCOVERY',
  
  /** Identifying barriers and challenges overcome */
  BARRIERS_DISCOVERY = 'BARRIERS_DISCOVERY',
  
  /** Capturing resolution and success metrics */
  RESOLUTION_METRICS = 'RESOLUTION_METRICS',
  
  /** Presenting summary for review */
  SUMMARY = 'SUMMARY',
  
  /** Making refinements based on feedback */
  REFINEMENT = 'REFINEMENT',
  
  /** Story collection complete */
  COMPLETED = 'COMPLETED'
}

/**
 * Phase configuration with goals and max follow-up attempts
 */
export interface PhaseConfig {
  phase: StoryPhase;
  goal: string;
  maxFollowUps: number;
  nextPhase: StoryPhase | null;
}

export const PHASE_CONFIGS: Record<StoryPhase, PhaseConfig> = {
  [StoryPhase.GREETING]: {
    phase: StoryPhase.GREETING,
    goal: 'Welcome the contributor and set context for the interview',
    maxFollowUps: 1,
    nextPhase: StoryPhase.PROBLEM_DISCOVERY
  },
  [StoryPhase.PROBLEM_DISCOVERY]: {
    phase: StoryPhase.PROBLEM_DISCOVERY,
    goal: 'Understand the problem or challenge the team was trying to solve',
    maxFollowUps: 3,
    nextPhase: StoryPhase.SOLUTION_DISCOVERY
  },
  [StoryPhase.SOLUTION_DISCOVERY]: {
    phase: StoryPhase.SOLUTION_DISCOVERY,
    goal: 'Learn about the solution that was implemented',
    maxFollowUps: 3,
    nextPhase: StoryPhase.BARRIERS_DISCOVERY
  },
  [StoryPhase.BARRIERS_DISCOVERY]: {
    phase: StoryPhase.BARRIERS_DISCOVERY,
    goal: 'Identify any barriers or challenges that had to be overcome',
    maxFollowUps: 2,
    nextPhase: StoryPhase.RESOLUTION_METRICS
  },
  [StoryPhase.RESOLUTION_METRICS]: {
    phase: StoryPhase.RESOLUTION_METRICS,
    goal: 'Capture the resolution and any success metrics or indicators',
    maxFollowUps: 2,
    nextPhase: StoryPhase.SUMMARY
  },
  [StoryPhase.SUMMARY]: {
    phase: StoryPhase.SUMMARY,
    goal: 'Present the compiled story for review and approval',
    maxFollowUps: 1,
    nextPhase: StoryPhase.COMPLETED
  },
  [StoryPhase.REFINEMENT]: {
    phase: StoryPhase.REFINEMENT,
    goal: 'Make requested changes to the story',
    maxFollowUps: 3,
    nextPhase: StoryPhase.SUMMARY
  },
  [StoryPhase.COMPLETED]: {
    phase: StoryPhase.COMPLETED,
    goal: 'Story collection is complete',
    maxFollowUps: 0,
    nextPhase: null
  }
};
