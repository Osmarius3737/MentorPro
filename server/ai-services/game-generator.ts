import OpenAI from 'openai';
import { extractTopicFromPrompt, capitalizeFirstLetter } from './mock-content-generator';
import { anthropicGameGenerator } from './anthropic-game-generator';

// The newest OpenAI model is "gpt-4o" which was released May 13, 2024. do not change this unless explicitly requested by the user
const MODEL = 'gpt-4o';

interface GameGenerationOptions {
  gameType: GameType;
  difficulty?: 'beginner' | 'intermediate' | 'advanced';
  content?: string;
  numItems?: number;
}

export enum GameType {
  MEMORY_MATCH = 'memory-match',
  DRAG_DROP = 'drag-drop',
  FLASHCARD_BLITZ = 'flashcard-blitz',
  WORD_BUILDER = 'word-builder',
  TRUE_FALSE = 'true-false',
  QUIZ_DUEL = 'quiz-duel'
}

export class GameGenerator {
  private openai: OpenAI | null = null;
  
  constructor() {
    if (process.env.OPENAI_API_KEY) {
      this.openai = new OpenAI({
        apiKey: process.env.OPENAI_API_KEY
      });
    }
  }
  
  public async generateGame(prompt: string, options: GameGenerationOptions): Promise<any> {
    const topic = extractTopicFromPrompt(prompt);
    
    try {
      // Try Anthropic first if available
      if (anthropicGameGenerator.isInitialized()) {
        try {
          console.log('Generating game with Anthropic Claude...');
          return await anthropicGameGenerator.generateGame(prompt, options);
        } catch (anthropicError) {
          console.error('Error generating game with Anthropic:', anthropicError);
          console.log('Falling back to OpenAI...');
        }
      }
      
      // Fall back to OpenAI if Anthropic fails or isn't available
      if (this.openai) {
        return await this.generateWithOpenAI(prompt, options);
      } else {
        console.log('AI API keys not found, using mock game generator');
        return this.generateMockGame(prompt, options);
      }
    } catch (error) {
      console.error('Error generating game:', error);
      return this.generateMockGame(prompt, options);
    }
  }
  
  private async generateWithOpenAI(prompt: string, options: GameGenerationOptions): Promise<any> {
    if (!this.openai) {
      throw new Error('OpenAI client is not initialized');
    }

    const { gameType, difficulty = 'intermediate', numItems = 8 } = options;
    
    let systemPrompt = `You are an educational game designer. Create a ${difficulty} level ${gameType.replace('-', ' ')} game based on the topic. `;
    
    switch (gameType) {
      case GameType.MEMORY_MATCH:
        systemPrompt += `Generate ${numItems} pairs of items (terms and definitions) for a memory match game. Return a JSON array with objects containing 'term' and 'definition' fields.`;
        break;
      case GameType.DRAG_DROP:
        systemPrompt += `Generate ${numItems} items to sort into categories for a drag and drop game. Return a JSON object with 'categories' array and 'items' array with 'text' and 'categoryId' fields.`;
        break;
      case GameType.FLASHCARD_BLITZ:
        systemPrompt += `Generate ${numItems} flashcards with questions and answers. Return a JSON array with objects containing 'question' and 'answer' fields.`;
        break;
      case GameType.WORD_BUILDER:
        systemPrompt += `Generate ${numItems} words related to the topic with their clues for a word puzzle. Return a JSON array with objects containing 'word' and 'clue' fields.`;
        break;
      case GameType.TRUE_FALSE:
        systemPrompt += `Generate ${numItems} true/false statements about the topic. Return a JSON array with objects containing 'statement' and 'isTrue' fields.`;
        break;
      case GameType.QUIZ_DUEL:
        systemPrompt += `Generate ${numItems} multiple-choice questions with 4 options each. Return a JSON array with objects containing 'question', 'options' array, and 'correctIndex' fields.`;
        break;
    }
    
    const response = await this.openai.chat.completions.create({
      model: MODEL,
      messages: [
        { 
          role: 'system', 
          content: systemPrompt
        },
        { 
          role: 'user', 
          content: prompt 
        }
      ],
      response_format: { type: 'json_object' }
    });
    
    const content = response.choices[0].message.content;
    if (!content) {
      throw new Error('Empty response from OpenAI');
    }
    
    try {
      const result = JSON.parse(content);
      return {
        type: gameType,
        difficulty,
        content: result
      };
    } catch (error) {
      console.error('Error parsing OpenAI response:', error);
      throw new Error('Failed to parse game data from OpenAI');
    }
  }
  
  private generateMockGame(prompt: string, options: GameGenerationOptions): any {
    const { gameType, difficulty = 'intermediate', numItems = 8 } = options;
    const topic = extractTopicFromPrompt(prompt);
    const timestamp = Date.now();
    
    switch (gameType) {
      case GameType.MEMORY_MATCH:
        return this.generateMemoryMatch(topic, numItems);
      case GameType.DRAG_DROP:
        return this.generateDragDrop(topic, numItems);
      case GameType.FLASHCARD_BLITZ:
        return this.generateFlashcardBlitz(topic, numItems);
      case GameType.WORD_BUILDER:
        return this.generateWordBuilder(topic, numItems);
      case GameType.TRUE_FALSE:
        return this.generateTrueFalse(topic, numItems);
      case GameType.QUIZ_DUEL:
        return this.generateQuizDuel(topic, numItems);
      default:
        return this.generateMemoryMatch(topic, numItems);
    }
  }
  
  private generateMemoryMatch(topic: string, numItems: number): any {
    const pairs = [
      { term: `${capitalizeFirstLetter(topic)} Concept 1`, definition: `Key definition about ${topic} concept 1` },
      { term: `${capitalizeFirstLetter(topic)} Theory`, definition: `Fundamental theory explaining ${topic}` },
      { term: `${capitalizeFirstLetter(topic)} Application`, definition: `Practical application of ${topic} in real-world scenarios` },
      { term: `${capitalizeFirstLetter(topic)} Framework`, definition: `Structured approach to implementing ${topic}` },
      { term: `${capitalizeFirstLetter(topic)} Method`, definition: `Standard method used in ${topic} processes` },
      { term: `${capitalizeFirstLetter(topic)} Best Practice`, definition: `Recommended approach for ${topic} implementation` },
      { term: `${capitalizeFirstLetter(topic)} Component`, definition: `Essential part of ${topic} architecture` },
      { term: `${capitalizeFirstLetter(topic)} Element`, definition: `Basic building block of ${topic} systems` },
      { term: `${capitalizeFirstLetter(topic)} Principle`, definition: `Fundamental rule guiding ${topic} applications` },
      { term: `${capitalizeFirstLetter(topic)} Challenge`, definition: `Common obstacle encountered in ${topic} implementation` }
    ];
    
    return {
      type: GameType.MEMORY_MATCH,
      difficulty: 'intermediate',
      content: {
        pairs: pairs.slice(0, numItems)
      }
    };
  }
  
  private generateDragDrop(topic: string, numItems: number): any {
    const categories = [
      { id: 1, name: `${capitalizeFirstLetter(topic)} Basics` },
      { id: 2, name: `${capitalizeFirstLetter(topic)} Advanced Concepts` },
      { id: 3, name: `${capitalizeFirstLetter(topic)} Applications` }
    ];
    
    const items = [
      { id: 1, text: `Introduction to ${topic}`, categoryId: 1 },
      { id: 2, text: `${capitalizeFirstLetter(topic)} fundamentals`, categoryId: 1 },
      { id: 3, text: `${capitalizeFirstLetter(topic)} principles`, categoryId: 1 },
      { id: 4, text: `Advanced ${topic} theory`, categoryId: 2 },
      { id: 5, text: `${capitalizeFirstLetter(topic)} optimization techniques`, categoryId: 2 },
      { id: 6, text: `Complex ${topic} analysis`, categoryId: 2 },
      { id: 7, text: `${capitalizeFirstLetter(topic)} in business`, categoryId: 3 },
      { id: 8, text: `${capitalizeFirstLetter(topic)} in education`, categoryId: 3 },
      { id: 9, text: `${capitalizeFirstLetter(topic)} in healthcare`, categoryId: 3 },
      { id: 10, text: `${capitalizeFirstLetter(topic)} in technology`, categoryId: 3 }
    ];
    
    return {
      type: GameType.DRAG_DROP,
      difficulty: 'intermediate',
      content: {
        categories,
        items: items.slice(0, numItems)
      }
    };
  }
  
  private generateFlashcardBlitz(topic: string, numItems: number): any {
    const cards = [
      { id: 1, question: `What is ${topic}?`, answer: `${capitalizeFirstLetter(topic)} is a system for organizing and understanding information in a structured way.` },
      { id: 2, question: `When was ${topic} first developed?`, answer: `The concept of ${topic} was first formally developed in the early modern period.` },
      { id: 3, question: `Who is considered the founder of ${topic}?`, answer: `Several scholars contributed to the development of ${topic}, though no single founder is universally recognized.` },
      { id: 4, question: `What are the key principles of ${topic}?`, answer: `The key principles include systematic organization, logical progression, and practical application.` },
      { id: 5, question: `How is ${topic} applied in modern contexts?`, answer: `${capitalizeFirstLetter(topic)} is applied across various fields including education, business, and technology.` },
      { id: 6, question: `What are common challenges in implementing ${topic}?`, answer: `Common challenges include adapting theoretical models to practical constraints and ensuring user adoption.` },
      { id: 7, question: `What are the benefits of mastering ${topic}?`, answer: `Benefits include improved problem-solving skills, better organizational abilities, and enhanced professional capabilities.` },
      { id: 8, question: `How has ${topic} evolved over time?`, answer: `${capitalizeFirstLetter(topic)} has evolved from basic conceptual frameworks to sophisticated methodologies with digital implementations.` },
      { id: 9, question: `What tools are commonly used in ${topic}?`, answer: `Common tools include specialized software, analytical frameworks, and collaborative platforms.` },
      { id: 10, question: `What is the future of ${topic}?`, answer: `The future likely involves greater integration with AI, more personalized approaches, and wider accessibility.` }
    ];
    
    return {
      type: GameType.FLASHCARD_BLITZ,
      difficulty: 'intermediate',
      content: {
        cards: cards.slice(0, numItems)
      }
    };
  }
  
  private generateWordBuilder(topic: string, numItems: number): any {
    const puzzles = [
      { word: "CONCEPT", clue: `A general idea derived from ${topic}` },
      { word: "THEORY", clue: `A systematic explanation of ${topic}` },
      { word: "METHOD", clue: `A systematic procedure related to ${topic}` },
      { word: "PROCESS", clue: `A series of actions in ${topic}` },
      { word: "ANALYSIS", clue: `Detailed examination of ${topic}` },
      { word: "FRAMEWORK", clue: `Basic structure underlying ${topic}` },
      { word: "PRINCIPLE", clue: `Fundamental truth or proposition of ${topic}` },
      { word: "APPROACH", clue: `A way of dealing with ${topic}` },
      { word: "ELEMENT", clue: `An essential part of ${topic}` },
      { word: "STRUCTURE", clue: `The arrangement of parts in ${topic}` }
    ];
    
    return {
      type: GameType.WORD_BUILDER,
      difficulty: 'intermediate',
      content: {
        puzzles: puzzles.slice(0, numItems)
      }
    };
  }
  
  private generateTrueFalse(topic: string, numItems: number): any {
    const statements = [
      { statement: `${capitalizeFirstLetter(topic)} originated in the 21st century.`, isTrue: false },
      { statement: `${capitalizeFirstLetter(topic)} is primarily applied in academic settings.`, isTrue: false },
      { statement: `${capitalizeFirstLetter(topic)} involves systematic organization of information.`, isTrue: true },
      { statement: `There are no practical applications for ${topic} in everyday life.`, isTrue: false },
      { statement: `${capitalizeFirstLetter(topic)} frameworks can be adapted to different contexts.`, isTrue: true },
      { statement: `${capitalizeFirstLetter(topic)} requires specialized equipment to implement.`, isTrue: false },
      { statement: `Understanding ${topic} can improve problem-solving skills.`, isTrue: true },
      { statement: `${capitalizeFirstLetter(topic)} is only useful for experts in the field.`, isTrue: false },
      { statement: `Modern technology has significantly enhanced how we apply ${topic}.`, isTrue: true },
      { statement: `${capitalizeFirstLetter(topic)} principles have remained unchanged for centuries.`, isTrue: false }
    ];
    
    return {
      type: GameType.TRUE_FALSE,
      difficulty: 'intermediate',
      content: {
        statements: statements.slice(0, numItems)
      }
    };
  }
  
  private generateQuizDuel(topic: string, numItems: number): any {
    const questions = [
      {
        question: `What is the primary purpose of ${topic}?`,
        options: [
          `To organize information systematically`,
          `To replace traditional methods entirely`,
          `To complicate existing processes`,
          `To eliminate the need for expertise`
        ],
        correctIndex: 0
      },
      {
        question: `Which of the following is NOT a key component of ${topic}?`,
        options: [
          `Structural elements`,
          `Process frameworks`,
          `Random assignment`,
          `Evaluation mechanisms`
        ],
        correctIndex: 2
      },
      {
        question: `How does ${topic} relate to practical applications?`,
        options: [
          `It has no practical applications`,
          `It provides frameworks for solving real-world problems`,
          `It only applies to theoretical situations`,
          `It replaces the need for practical skills`
        ],
        correctIndex: 1
      },
      {
        question: `What is a key challenge when implementing ${topic} in real-world scenarios?`,
        options: [
          `Adapting theoretical models to practical constraints`,
          `Ignoring stakeholder feedback`,
          `Avoiding documentation`,
          `Implementing solutions without testing`
        ],
        correctIndex: 0
      },
      {
        question: `Which approach is most effective when studying ${topic}?`,
        options: [
          `Memorizing definitions without understanding context`,
          `Focusing only on theoretical aspects`,
          `Combining theory with practical application`,
          `Skipping foundational concepts`
        ],
        correctIndex: 2
      },
      {
        question: `What role does technology play in modern applications of ${topic}?`,
        options: [
          `It has made ${topic} obsolete`,
          `It has no significant impact on ${topic}`,
          `It has enhanced the implementation and reach of ${topic}`,
          `It has complicated ${topic} unnecessarily`
        ],
        correctIndex: 2
      },
      {
        question: `Which field has been LEAST influenced by ${topic}?`,
        options: [
          `Education`,
          `Business`,
          `Ancient mythology`,
          `Healthcare`
        ],
        correctIndex: 2
      },
      {
        question: `What is a common misconception about ${topic}?`,
        options: [
          `It's only useful for experts`,
          `It's too complex for practical use`,
          `It's only theoretical with no practical applications`,
          `All of the above are common misconceptions`
        ],
        correctIndex: 3
      },
      {
        question: `How has the understanding of ${topic} evolved over time?`,
        options: [
          `It has remained exactly the same`,
          `It has become increasingly complex and nuanced`,
          `It has been completely abandoned`,
          `It has been simplified to the point of being trivial`
        ],
        correctIndex: 1
      },
      {
        question: `What is likely to be the future direction of ${topic}?`,
        options: [
          `Gradual obsolescence`,
          `Increasing integration with AI and technology`,
          `Return to basic principles only`,
          `Complete replacement by automated systems`
        ],
        correctIndex: 1
      }
    ];
    
    return {
      type: GameType.QUIZ_DUEL,
      difficulty: 'intermediate',
      content: {
        questions: questions.slice(0, numItems)
      }
    };
  }
}

export const gameGenerator = new GameGenerator();