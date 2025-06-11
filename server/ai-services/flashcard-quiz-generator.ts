import OpenAI from 'openai';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export interface FlashcardData {
  id: string;
  front: string;
  back: string;
  difficulty: 'easy' | 'medium' | 'hard';
  category?: string;
  hints?: string[];
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctAnswer: number;
  explanation: string;
  difficulty: 'easy' | 'medium' | 'hard';
  category?: string;
}

export interface FlashcardPack {
  id: string;
  title: string;
  description: string;
  flashcards: FlashcardData[];
  totalCards: number;
  difficulty: 'easy' | 'medium' | 'hard';
  category: string;
}

export interface QuizPack {
  id: string;
  title: string;
  description: string;
  questions: QuizQuestion[];
  totalQuestions: number;
  difficulty: 'easy' | 'medium' | 'hard';
  category: string;
  timeLimit?: number;
}

export class FlashcardQuizGenerator {
  private static instance: FlashcardQuizGenerator;

  public static getInstance(): FlashcardQuizGenerator {
    if (!FlashcardQuizGenerator.instance) {
      FlashcardQuizGenerator.instance = new FlashcardQuizGenerator();
    }
    return FlashcardQuizGenerator.instance;
  }

  async generateFlashcards(
    topic: string,
    language: string,
    count: number = 10,
    difficulty: 'easy' | 'medium' | 'hard' = 'medium',
    category?: string
  ): Promise<FlashcardPack> {
    try {
      const prompt = this.buildFlashcardPrompt(topic, language, count, difficulty, category);
      
      const completion = await openai.chat.completions.create({
        model: "gpt-4o", // the newest OpenAI model is "gpt-4o" which was released May 13, 2024. do not change this unless explicitly requested by the user
        messages: [
          {
            role: "system",
            content: "You are an expert educational content creator specializing in flashcard generation. Create high-quality, pedagogically sound flashcards that follow spaced repetition principles."
          },
          {
            role: "user",
            content: prompt
          }
        ],
        response_format: { type: "json_object" },
        temperature: 0.7,
        max_tokens: 3000
      });

      const result = JSON.parse(completion.choices[0].message.content || '{}');
      
      // Validate and structure the response
      if (!result.flashcards || !Array.isArray(result.flashcards)) {
        throw new Error('Invalid flashcard data received from AI');
      }

      const flashcards: FlashcardData[] = result.flashcards.map((card: any, index: number) => ({
        id: `flashcard-${Date.now()}-${index}`,
        front: card.front || card.question || '',
        back: card.back || card.answer || '',
        difficulty: card.difficulty || difficulty,
        category: card.category || category || topic,
        hints: card.hints || []
      }));

      return {
        id: `flashcard-pack-${Date.now()}`,
        title: result.title || `${topic} Flashcards`,
        description: result.description || `Learn ${topic} with these interactive flashcards`,
        flashcards,
        totalCards: flashcards.length,
        difficulty,
        category: category || topic
      };

    } catch (error) {
      console.error('Error generating flashcards:', error);
      throw new Error('Failed to generate flashcards');
    }
  }

  async generateQuiz(
    topic: string,
    language: string,
    questionCount: number = 5,
    difficulty: 'easy' | 'medium' | 'hard' = 'medium',
    category?: string,
    timeLimit?: number
  ): Promise<QuizPack> {
    try {
      const prompt = this.buildQuizPrompt(topic, language, questionCount, difficulty, category);
      
      const completion = await openai.chat.completions.create({
        model: "gpt-4o", // the newest OpenAI model is "gpt-4o" which was released May 13, 2024. do not change this unless explicitly requested by the user
        messages: [
          {
            role: "system",
            content: "You are an expert educational assessment creator. Generate high-quality multiple-choice questions that test understanding, not just memorization."
          },
          {
            role: "user",
            content: prompt
          }
        ],
        response_format: { type: "json_object" },
        temperature: 0.7,
        max_tokens: 3000
      });

      const result = JSON.parse(completion.choices[0].message.content || '{}');
      
      // Validate and structure the response
      if (!result.questions || !Array.isArray(result.questions)) {
        throw new Error('Invalid quiz data received from AI');
      }

      const questions: QuizQuestion[] = result.questions.map((q: any, index: number) => ({
        id: `quiz-question-${Date.now()}-${index}`,
        question: q.question || '',
        options: q.options || [],
        correctAnswer: typeof q.correctAnswer === 'number' ? q.correctAnswer : 0,
        explanation: q.explanation || '',
        difficulty: q.difficulty || difficulty,
        category: q.category || category || topic
      }));

      return {
        id: `quiz-pack-${Date.now()}`,
        title: result.title || `${topic} Quiz`,
        description: result.description || `Test your knowledge of ${topic}`,
        questions,
        totalQuestions: questions.length,
        difficulty,
        category: category || topic,
        timeLimit
      };

    } catch (error) {
      console.error('Error generating quiz:', error);
      throw new Error('Failed to generate quiz');
    }
  }

  private buildFlashcardPrompt(
    topic: string,
    language: string,
    count: number,
    difficulty: string,
    category?: string
  ): string {
    return `Generate ${count} educational flashcards about "${topic}" in ${language}.

Requirements:
- Difficulty level: ${difficulty}
- Category: ${category || topic}
- Each flashcard should have a clear front (question/term) and back (answer/definition)
- Include helpful hints when appropriate
- Make cards progressively challenging
- Focus on key concepts and practical knowledge
- Use clear, concise language
- Avoid overly technical jargon unless necessary

Format your response as JSON with this structure:
{
  "title": "Flashcard pack title",
  "description": "Brief description of the flashcard pack",
  "flashcards": [
    {
      "front": "Question or term",
      "back": "Answer or definition",
      "difficulty": "easy|medium|hard",
      "category": "category name",
      "hints": ["hint1", "hint2"]
    }
  ]
}

Make sure each flashcard is educational, accurate, and follows spaced repetition best practices.`;
  }

  private buildQuizPrompt(
    topic: string,
    language: string,
    questionCount: number,
    difficulty: string,
    category?: string
  ): string {
    return `Generate ${questionCount} multiple-choice quiz questions about "${topic}" in ${language}.

Requirements:
- Difficulty level: ${difficulty}
- Category: ${category || topic}
- Each question should have 4 multiple-choice options
- Include clear explanations for correct answers
- Test understanding, not just memorization
- Avoid trick questions or ambiguous wording
- Make questions progressively challenging
- Focus on key concepts and practical application

Format your response as JSON with this structure:
{
  "title": "Quiz title",
  "description": "Brief description of the quiz",
  "questions": [
    {
      "question": "The actual question text",
      "options": ["Option A", "Option B", "Option C", "Option D"],
      "correctAnswer": 0,
      "explanation": "Why this answer is correct",
      "difficulty": "easy|medium|hard",
      "category": "category name"
    }
  ]
}

Make sure each question is clear, accurate, and educationally valuable.`;
  }
}

export const flashcardQuizGenerator = FlashcardQuizGenerator.getInstance();