import { v4 as uuidv4 } from 'uuid';
import { 
  IConversationService, 
  ConversationResponse,
  StartSessionOptions 
} from '../../domain/interfaces/IConversationService.js';
import { ILLMProvider, LLMMessage } from '../../domain/interfaces/ILLMProvider.js';
import { IStorageProvider } from '../../domain/interfaces/IStorageProvider.js';
import { 
  Session, 
  ContributorInfo, 
  createSession, 
  addMessage, 
  advancePhase,
  incrementFollowUp,
  updateExtractedData,
  ExtractedStoryData
} from '../../domain/entities/Session.js';
import { Message, MessageRole, createMessage, toProviderFormat } from '../../domain/entities/Message.js';
import { Story, createStoryFromSession } from '../../domain/entities/Story.js';
import { StoryPhase, PHASE_CONFIGS } from '../../domain/value-objects/StoryPhase.js';
import { PHASE_PROMPTS } from '../../config/prompts.config.js';
import { 
  generateSystemPrompt, 
  generateStorySummary,
  generateBlogStoryPrompt
} from '../prompts/InterviewerPrompt.js';

/**
 * Conversation service implementation
 * Manages the interview flow and state machine
 */
export class ConversationService implements IConversationService {
  private activeSessions = new Map<string, Session>();

  constructor(
    private llmProvider: ILLMProvider,
    private storageProvider: IStorageProvider
  ) {}

  async startSession(
    contributor: ContributorInfo,
    options?: StartSessionOptions
  ): Promise<{ session: Session; greeting: Message }> {
    const sessionId = uuidv4();
    let session = createSession(sessionId, contributor);

    // Get the greeting message
    const greetingContent = options?.customGreeting || PHASE_PROMPTS[StoryPhase.GREETING].primaryQuestion;
    
    const greetingMessage = createMessage(
      uuidv4(),
      MessageRole.ASSISTANT,
      greetingContent,
      { phase: StoryPhase.GREETING }
    );

    // Add greeting to session and advance to problem discovery
    session = addMessage(session, greetingMessage);
    session = advancePhase(session, StoryPhase.PROBLEM_DISCOVERY);

    // Store session
    this.activeSessions.set(sessionId, session);
    await this.storageProvider.saveSession(session);

    return { session, greeting: greetingMessage };
  }

  async sendMessage(
    sessionId: string,
    content: string,
    isVoiceTranscription: boolean = false
  ): Promise<ConversationResponse> {
    // Get session
    let session = await this.getSessionInternal(sessionId);
    if (!session) {
      throw new Error(`Session ${sessionId} not found`);
    }

    if (!session.isActive) {
      throw new Error(`Session ${sessionId} is no longer active`);
    }

    // Create user message
    const userMessage = createMessage(
      uuidv4(),
      MessageRole.USER,
      content,
      { 
        isVoiceTranscription, 
        phase: session.currentPhase 
      }
    );
    session = addMessage(session, userMessage);

    // Extract information from the user's response
    const extractedInfo = await this.extractInformation(content, session);
    if (Object.keys(extractedInfo).length > 0) {
      session = updateExtractedData(session, extractedInfo);
    }

    // Determine if we should move to next phase
    const shouldAdvance = this.shouldAdvancePhase(session, content);
    
    if (shouldAdvance) {
      const nextPhase = this.getNextPhase(session.currentPhase);
      if (nextPhase) {
        session = advancePhase(session, nextPhase);
      }
    } else {
      session = incrementFollowUp(session);
    }

    // Generate AI response
    const aiResponse = await this.generateResponse(session);
    
    const aiMessage = createMessage(
      uuidv4(),
      MessageRole.ASSISTANT,
      aiResponse,
      { phase: session.currentPhase }
    );
    session = addMessage(session, aiMessage);

    // Check if conversation is complete
    const isComplete = session.currentPhase === StoryPhase.COMPLETED;
    if (isComplete) {
      session = { ...session, isActive: false };
    }

    // Save session
    this.activeSessions.set(sessionId, session);
    await this.storageProvider.saveSession(session);

    return {
      message: aiMessage,
      currentPhase: session.currentPhase,
      isComplete,
      progress: this.calculateProgress(session),
      suggestedActions: this.getSuggestedActions(session)
    };
  }

  async getSession(sessionId: string): Promise<Session | null> {
    return this.getSessionInternal(sessionId);
  }

  async endSession(sessionId: string, approved: boolean): Promise<Story> {
    const session = await this.getSessionInternal(sessionId);
    if (!session) {
      throw new Error(`Session ${sessionId} not found`);
    }

    // Create story from session data
    const storyId = uuidv4();
    const story = createStoryFromSession(
      storyId,
      sessionId,
      session.contributor,
      session.extractedData
    );

    // Save story
    await this.storageProvider.saveStory(story);

    // Mark session as inactive
    const updatedSession = { ...session, isActive: false };
    this.activeSessions.set(sessionId, updatedSession);
    await this.storageProvider.saveSession(updatedSession);

    return story;
  }

  async requestChanges(
    sessionId: string,
    feedback: string
  ): Promise<ConversationResponse> {
    let session = await this.getSessionInternal(sessionId);
    if (!session) {
      throw new Error(`Session ${sessionId} not found`);
    }

    // Move to refinement phase
    session = advancePhase(session, StoryPhase.REFINEMENT);
    
    // Process the feedback as a regular message
    return this.sendMessage(sessionId, feedback);
  }

  async getHistory(sessionId: string): Promise<Message[]> {
    const session = await this.getSessionInternal(sessionId);
    if (!session) {
      throw new Error(`Session ${sessionId} not found`);
    }
    return session.messages;
  }

  calculateProgress(session: Session): number {
    const phaseOrder = [
      StoryPhase.GREETING,
      StoryPhase.PROBLEM_DISCOVERY,
      StoryPhase.SOLUTION_DISCOVERY,
      StoryPhase.BARRIERS_DISCOVERY,
      StoryPhase.RESOLUTION_METRICS,
      StoryPhase.SUMMARY,
      StoryPhase.COMPLETED
    ];

    const currentIndex = phaseOrder.indexOf(session.currentPhase);
    if (currentIndex === -1) return 0;
    
    // Calculate base progress from phase
    const baseProgress = (currentIndex / (phaseOrder.length - 1)) * 100;
    
    // Add partial progress within phase based on follow-up count
    const phaseConfig = PHASE_CONFIGS[session.currentPhase];
    const phaseProgress = phaseConfig.maxFollowUps > 0 
      ? (session.followUpCount / phaseConfig.maxFollowUps) * (100 / phaseOrder.length)
      : 0;

    return Math.min(100, Math.round(baseProgress + phaseProgress));
  }

  private async getSessionInternal(sessionId: string): Promise<Session | null> {
    // Check memory first
    const cachedSession = this.activeSessions.get(sessionId);
    if (cachedSession) return cachedSession;

    // Try storage
    const storedSession = await this.storageProvider.getSession(sessionId);
    if (storedSession) {
      this.activeSessions.set(sessionId, storedSession);
    }
    return storedSession;
  }

  private async generateResponse(session: Session): Promise<string> {
    // If in summary phase, generate a blog-style story using the LLM
    if (session.currentPhase === StoryPhase.SUMMARY) {
      const blogPrompt = generateBlogStoryPrompt(
        session.extractedData,
        session.contributor.name,
        session.contributor.team
      );
      
      const blogResponse = await this.llmProvider.chat(
        [{ role: 'user', content: blogPrompt }],
        { temperature: 0.7, maxTokens: 1500 }
      );
      
      return `${PHASE_PROMPTS[StoryPhase.SUMMARY].primaryQuestion}\n\n${blogResponse.content}`;
    }

    // If completed, return completion message
    if (session.currentPhase === StoryPhase.COMPLETED) {
      return PHASE_PROMPTS[StoryPhase.COMPLETED].primaryQuestion;
    }

    // Build messages for LLM
    const systemPrompt = generateSystemPrompt(session);
    const messages: LLMMessage[] = [
      { role: 'system', content: systemPrompt },
      ...this.convertToLLMMessages(session.messages)
    ];

    // Get response from LLM
    const response = await this.llmProvider.chat(messages, {
      temperature: 0.7,
      maxTokens: 500
    });

    return response.content;
  }

  private convertToLLMMessages(messages: Message[]): LLMMessage[] {
    return messages.map(m => ({
      role: m.role === MessageRole.ASSISTANT ? 'assistant' as const : 
            m.role === MessageRole.USER ? 'user' as const : 'system' as const,
      content: m.content
    }));
  }

  private async extractInformation(
    userMessage: string,
    session: Session
  ): Promise<Partial<ExtractedStoryData>> {
    // Use simple keyword-based extraction for efficiency
    // Could be enhanced with LLM-based extraction for more accuracy
    
    const phase = session.currentPhase;
    const extracted: Partial<ExtractedStoryData> = {};
    const content = userMessage.toLowerCase();

    switch (phase) {
      case StoryPhase.PROBLEM_DISCOVERY:
        if (content.length > 20) {
          extracted.problem = userMessage;
          // Look for impact keywords
          if (content.includes('impact') || content.includes('affect') || 
              content.includes('caused') || content.includes('result')) {
            extracted.problemImpact = userMessage;
          }
        }
        break;

      case StoryPhase.SOLUTION_DISCOVERY:
        if (content.length > 20) {
          extracted.solution = userMessage;
          // Look for technical details
          if (content.includes('using') || content.includes('built') ||
              content.includes('implement') || content.includes('tech')) {
            extracted.solutionDetails = userMessage;
          }
        }
        break;

      case StoryPhase.BARRIERS_DISCOVERY:
        if (content.length > 10) {
          const barriers = session.extractedData.barriers || [];
          barriers.push(userMessage);
          extracted.barriers = barriers;
        }
        break;

      case StoryPhase.RESOLUTION_METRICS:
        if (content.length > 10) {
          extracted.resolution = userMessage;
          // Look for metrics
          if (/\d+%?/.test(content) || content.includes('improve') ||
              content.includes('reduce') || content.includes('increase')) {
            const metrics = session.extractedData.metrics || [];
            metrics.push(userMessage);
            extracted.metrics = metrics;
          }
        }
        break;
    }

    return extracted;
  }

  private shouldAdvancePhase(session: Session, userMessage: string): boolean {
    const phaseConfig = PHASE_CONFIGS[session.currentPhase];
    const phasePrompts = PHASE_PROMPTS[session.currentPhase];
    
    // Check if max follow-ups reached
    if (session.followUpCount >= phaseConfig.maxFollowUps) {
      return true;
    }

    // Check for completion indicators in the message
    const messageLower = userMessage.toLowerCase();
    const hasCompletionIndicator = phasePrompts.completionIndicators.some(
      indicator => messageLower.includes(indicator.toLowerCase())
    );

    // Need at least some substance in the response
    const hasSubstance = userMessage.length > 30;

    // In summary phase, check for approval
    if (session.currentPhase === StoryPhase.SUMMARY) {
      const approvalWords = ['yes', 'looks good', 'correct', 'approve', 'perfect', 'great', 'good'];
      return approvalWords.some(word => messageLower.includes(word));
    }

    return hasCompletionIndicator && hasSubstance;
  }

  private getNextPhase(currentPhase: StoryPhase): StoryPhase | null {
    return PHASE_CONFIGS[currentPhase].nextPhase;
  }

  private getSuggestedActions(session: Session): string[] {
    const actions: string[] = [];

    switch (session.currentPhase) {
      case StoryPhase.SUMMARY:
        actions.push('approve');
        actions.push('request_changes');
        break;
      case StoryPhase.COMPLETED:
        actions.push('view_story');
        actions.push('start_new');
        break;
      default:
        actions.push('continue');
        if (session.messages.length > 4) {
          actions.push('skip_to_summary');
        }
    }

    return actions;
  }
}
