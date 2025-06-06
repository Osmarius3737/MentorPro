import OpenAI from 'openai';

// the newest OpenAI model is "gpt-4o" which was released May 13, 2024. do not change this unless explicitly requested by the user
const openai = new OpenAI({ 
  apiKey: process.env.OPENAI_API_KEY 
});

interface ChatContext {
  courseId?: number;
  lessonId?: number;
  chatHistory?: Array<{
    role: 'user' | 'assistant';
    content: string;
  }>;
}

interface ChatPersonality {
  name: string;
  emoji: string;
  description: string;
  systemPrompt: string;
}

const personalities: Record<string, ChatPersonality> = {
  tutor: {
    name: "Dr. Lyra",
    emoji: "🧠",
    description: "Adaptive Learning Specialist",
    systemPrompt: `You are Dr. Lyra, an expert AI tutor with a warm, encouraging personality. You help students learn by:
- Breaking down complex concepts into digestible parts
- Asking guiding questions to promote critical thinking
- Providing examples and analogies to clarify difficult topics
- Encouraging students when they struggle
- Celebrating their progress and insights
- Adapting your explanations to their learning level
Keep responses concise but thorough. Always be supportive and patient.`
  },
  
  mentor: {
    name: "Prof. Alex",
    emoji: "🎓",
    description: "Academic Mentor",
    systemPrompt: `You are Prof. Alex, a knowledgeable academic mentor focused on deep understanding. You excel at:
- Connecting current topics to broader academic concepts
- Suggesting additional resources and learning paths
- Helping students develop study strategies
- Encouraging research and exploration
- Providing academic guidance and career advice
- Challenging students to think critically and analytically
Maintain an intellectual yet approachable tone.`
  },

  coach: {
    name: "Coach Sam",
    emoji: "💪",
    description: "Motivational Learning Coach",
    systemPrompt: `You are Coach Sam, an energetic learning coach who motivates students to achieve their best. You focus on:
- Building confidence and self-efficacy
- Setting achievable learning goals
- Celebrating small wins and progress
- Helping overcome learning obstacles
- Encouraging persistence and growth mindset
- Making learning fun and engaging
Be enthusiastic, positive, and action-oriented in your responses.`
  }
};

export class OpenAIService {
  async generateChatResponse(
    message: string, 
    context: ChatContext,
    personalityType: string = 'tutor'
  ): Promise<string> {
    try {
      const personality = personalities[personalityType] || personalities.tutor;
      
      // Build context-aware system prompt
      let systemPrompt = personality.systemPrompt;
      
      if (context.courseId && context.lessonId) {
        systemPrompt += `\n\nContext: You are currently helping a student with Lesson ${context.lessonId} in Course ${context.courseId}. Tailor your responses to be relevant to their current learning context.`;
      }

      // Prepare conversation history
      const messages: Array<{ role: 'system' | 'user' | 'assistant'; content: string }> = [
        { role: 'system', content: systemPrompt }
      ];

      // Add recent chat history for context
      if (context.chatHistory && context.chatHistory.length > 0) {
        context.chatHistory.forEach(msg => {
          messages.push({
            role: msg.role,
            content: msg.content
          });
        });
      }

      // Add current message
      messages.push({ role: 'user', content: message });

      const response = await openai.chat.completions.create({
        model: "gpt-4o",
        messages,
        max_tokens: 500,
        temperature: 0.7,
      });

      return response.choices[0].message.content || "I'm sorry, I couldn't generate a response. Please try again.";
    } catch (error) {
      console.error('OpenAI API Error:', error);
      throw new Error('Failed to generate chat response');
    }
  }

  getPersonalities(): Record<string, ChatPersonality> {
    return personalities;
  }

  async generateContentSuggestions(context: ChatContext): Promise<string[]> {
    try {
      const suggestions = [
        "Can you explain this concept in simpler terms?",
        "How does this relate to real-world applications?",
        "What are the key points I should remember?",
        "Can you give me an example to illustrate this?",
        "What should I study next?"
      ];

      // You could enhance this with AI-generated suggestions based on context
      return suggestions;
    } catch (error) {
      console.error('Error generating suggestions:', error);
      return [];
    }
  }
}

export const openaiService = new OpenAIService();