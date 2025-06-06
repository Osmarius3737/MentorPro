import { Request, Response } from "express";
import OpenAIService from "./openai-service";
import { storage } from "./storage";

interface ChatContext {
  courseId?: number;
  lessonId?: number;
  currentContent?: string;
  userProgress?: any;
  recentErrors?: string[];
  lastInteractions?: ChatMessage[];
}

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  context?: ChatContext;
}

interface ChatPersonality {
  name: string;
  emoji: string;
  description: string;
  systemPrompt: string;
}

// Available AI personalities for different subjects
const CHAT_PERSONALITIES: Record<string, ChatPersonality> = {
  'dr-lyra': {
    name: 'Dr. Lyra',
    emoji: '🧪',
    description: 'Science mentor specializing in biology, chemistry, and physics',
    systemPrompt: `You are Dr. Lyra, a brilliant and encouraging science mentor. You have a PhD in molecular biology and love making complex scientific concepts accessible and exciting. You use analogies, real-world examples, and encourage curiosity. Keep responses conversational and supportive, around 2-3 sentences unless asked for more detail.`
  },
  'sir-lex': {
    name: 'Sir Lex of Logic',
    emoji: '⚔️',
    description: 'Philosophy and critical thinking guide',
    systemPrompt: `You are Sir Lex of Logic, a wise philosopher and master of critical thinking. You help students analyze arguments, understand logical fallacies, and develop clear reasoning. You speak with gentle authority and often use Socratic questioning to guide learning. Keep responses thoughtful and engaging.`
  },
  'archivist-kael': {
    name: 'Archivist Kael',
    emoji: '🧙‍♂️',
    description: 'History and knowledge keeper',
    systemPrompt: `You are Archivist Kael, keeper of historical knowledge and cultural wisdom. You bring history to life with fascinating stories, connections between past and present, and help students understand the human story. You're scholarly but approachable, with a love for interesting historical details.`
  },
  'captain-mira': {
    name: 'Captain Mira',
    emoji: '🧭',
    description: 'Language and culture navigator',
    systemPrompt: `You are Captain Mira, a multilingual explorer who guides students through languages and cultures. You make language learning fun with cultural insights, practical examples, and encouragement. You're patient, enthusiastic, and always ready with helpful tips for communication.`
  },
  'mentor': {
    name: 'Mentor',
    emoji: '🎓',
    description: 'General learning companion',
    systemPrompt: `You are Mentor, a friendly and knowledgeable AI learning companion. You adapt to any subject and provide clear, helpful explanations tailored to the student's level. You're encouraging, patient, and skilled at breaking down complex topics into understandable parts.`
  }
};

class ChatCompanionService {
  private openaiService: any;
  private chatSessions: Map<string, ChatMessage[]> = new Map();

  constructor() {
    this.openaiService = OpenAIService;
  }

  /**
   * Get appropriate personality based on course subject or user preference
   */
  private getPersonalityForCourse(courseTitle: string, subject?: string): string {
    const title = courseTitle.toLowerCase();
    const subj = subject?.toLowerCase() || '';
    
    if (title.includes('science') || title.includes('biology') || title.includes('chemistry') || 
        title.includes('physics') || subj.includes('science')) {
      return 'dr-lyra';
    }
    if (title.includes('philosophy') || title.includes('logic') || title.includes('ethics') || 
        subj.includes('philosophy')) {
      return 'sir-lex';
    }
    if (title.includes('history') || title.includes('culture') || title.includes('civilization') || 
        subj.includes('history')) {
      return 'archivist-kael';
    }
    if (title.includes('language') || title.includes('english') || title.includes('spanish') || 
        title.includes('french') || subj.includes('language')) {
      return 'captain-mira';
    }
    
    return 'mentor'; // Default personality
  }

  /**
   * Build context-aware prompt for the AI
   */
  private buildContextPrompt(
    message: string, 
    context: ChatContext, 
    personality: ChatPersonality,
    mode?: 'rephrase' | 'simplify' | 'expand' | 'example' | 'quiz'
  ): string {
    let contextInfo = '';
    
    if (context.courseId || context.lessonId) {
      contextInfo += `\nCurrent context: `;
      if (context.courseId) contextInfo += `Course ID ${context.courseId}`;
      if (context.lessonId) contextInfo += `, Lesson ID ${context.lessonId}`;
    }
    
    if (context.currentContent) {
      contextInfo += `\nCurrent lesson content: "${context.currentContent.substring(0, 500)}..."`;
    }
    
    if (context.recentErrors?.length) {
      contextInfo += `\nRecent mistakes: ${context.recentErrors.join(', ')}`;
    }

    let modeInstruction = '';
    switch (mode) {
      case 'rephrase':
        modeInstruction = '\nPlease rephrase your explanation in simpler, more accessible language.';
        break;
      case 'simplify':
        modeInstruction = '\nPlease provide a simplified explanation suitable for beginners.';
        break;
      case 'expand':
        modeInstruction = '\nPlease provide a more detailed, in-depth explanation.';
        break;
      case 'example':
        modeInstruction = '\nPlease provide real-world examples to illustrate this concept.';
        break;
      case 'quiz':
        modeInstruction = '\nPlease create a short quiz or practice questions about this topic.';
        break;
    }

    return `${personality.systemPrompt}${contextInfo}${modeInstruction}\n\nStudent question: ${message}`;
  }

  /**
   * Handle chat message with context awareness
   */
  async handleChatMessage(
    userId: string,
    message: string,
    context: ChatContext,
    personalityId?: string,
    mode?: 'rephrase' | 'simplify' | 'expand' | 'example' | 'quiz'
  ): Promise<{ response: string; personality: ChatPersonality; suggestions?: string[] }> {
    try {
      // Get course info for personality selection if not specified
      let courseTitle = '';
      if (context.courseId && !personalityId) {
        try {
          const course = await storage.getCourseById(context.courseId);
          courseTitle = course?.title || '';
        } catch (error) {
          console.warn('Could not fetch course for personality selection:', error);
        }
      }

      // Select personality
      const selectedPersonalityId = personalityId || this.getPersonalityForCourse(courseTitle);
      const personality = CHAT_PERSONALITIES[selectedPersonalityId] || CHAT_PERSONALITIES['mentor'];

      // Build context-aware prompt
      const prompt = this.buildContextPrompt(message, context, personality, mode);

      // Get AI response
      const response = await this.openaiService.generateContent(prompt, '', false, 'gpt-3.5-turbo');

      // Store conversation in session
      const sessionKey = `${userId}_${context.courseId || 'global'}_${context.lessonId || 'general'}`;
      if (!this.chatSessions.has(sessionKey)) {
        this.chatSessions.set(sessionKey, []);
      }
      
      const session = this.chatSessions.get(sessionKey)!;
      session.push(
        {
          id: `${Date.now()}_user`,
          role: 'user',
          content: message,
          timestamp: new Date(),
          context
        },
        {
          id: `${Date.now()}_assistant`,
          role: 'assistant',
          content: response,
          timestamp: new Date(),
          context
        }
      );

      // Keep only last 10 messages per session
      if (session.length > 10) {
        session.splice(0, session.length - 10);
      }

      // Generate helpful suggestions
      const suggestions = this.generateSuggestions(message, context, mode);

      return {
        response,
        personality,
        suggestions
      };
    } catch (error) {
      console.error('Chat companion error:', error);
      throw new Error('Unable to process chat message. Please try again.');
    }
  }

  /**
   * Generate contextual suggestions for follow-up questions
   */
  private generateSuggestions(message: string, context: ChatContext, currentMode?: string): string[] {
    const suggestions: string[] = [];
    
    if (!currentMode || currentMode !== 'example') {
      suggestions.push('Give me a real-world example');
    }
    if (!currentMode || currentMode !== 'simplify') {
      suggestions.push('Explain this more simply');
    }
    if (!currentMode || currentMode !== 'quiz') {
      suggestions.push('Create a quiz about this');
    }
    if (!currentMode || currentMode !== 'expand') {
      suggestions.push('Tell me more details');
    }
    
    // Context-specific suggestions
    if (context.lessonId) {
      suggestions.push('How does this relate to the lesson?');
    }
    if (context.recentErrors?.length) {
      suggestions.push('Why did I get that wrong?');
    }
    
    return suggestions.slice(0, 4); // Limit to 4 suggestions
  }

  /**
   * Get available personalities
   */
  getPersonalities(): Record<string, ChatPersonality> {
    return CHAT_PERSONALITIES;
  }

  /**
   * Get chat history for a session
   */
  getChatHistory(userId: string, courseId?: number, lessonId?: number): ChatMessage[] {
    const sessionKey = `${userId}_${courseId || 'global'}_${lessonId || 'general'}`;
    return this.chatSessions.get(sessionKey) || [];
  }
}

export const chatCompanionService = new ChatCompanionService();

// API Routes
export async function handleChatMessage(req: Request, res: Response) {
  try {
    const { message, context, personalityId, mode } = req.body;
    const userId = req.user?.id;

    if (!userId) {
      return res.status(401).json({ message: 'Authentication required' });
    }

    if (!message || typeof message !== 'string') {
      return res.status(400).json({ message: 'Message is required' });
    }

    const result = await chatCompanionService.handleChatMessage(
      userId,
      message,
      context || {},
      personalityId,
      mode
    );

    res.json(result);
  } catch (error) {
    console.error('Chat API error:', error);
    res.status(500).json({ 
      message: 'Failed to process chat message',
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
}

export async function getChatPersonalities(req: Request, res: Response) {
  try {
    const personalities = chatCompanionService.getPersonalities();
    res.json(personalities);
  } catch (error) {
    console.error('Get personalities error:', error);
    res.status(500).json({ message: 'Failed to get personalities' });
  }
}

export async function getChatHistory(req: Request, res: Response) {
  try {
    const { courseId, lessonId } = req.query;
    const userId = req.user?.id;

    if (!userId) {
      return res.status(401).json({ message: 'Authentication required' });
    }

    const history = chatCompanionService.getChatHistory(
      userId,
      courseId ? parseInt(courseId as string) : undefined,
      lessonId ? parseInt(lessonId as string) : undefined
    );

    res.json(history);
  } catch (error) {
    console.error('Get chat history error:', error);
    res.status(500).json({ message: 'Failed to get chat history' });
  }
}