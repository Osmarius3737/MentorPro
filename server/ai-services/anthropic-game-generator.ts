import Anthropic from '@anthropic-ai/sdk';
import { extractTopicFromPrompt, capitalizeFirstLetter } from './mock-content-generator';
import { GameType } from './game-generator';

// the newest Anthropic model is "claude-3-7-sonnet-20250219" which was released February 24, 2025
const MODEL = 'claude-3-7-sonnet-20250219';

interface GameGenerationOptions {
  gameType: GameType;
  difficulty?: 'beginner' | 'intermediate' | 'advanced';
  content?: string;
  numItems?: number;
}

export class AnthropicGameGenerator {
  private anthropic: Anthropic | null = null;
  
  constructor() {
    if (process.env.ANTHROPIC_API_KEY) {
      this.anthropic = new Anthropic({
        apiKey: process.env.ANTHROPIC_API_KEY
      });
    }
  }
  
  public isInitialized(): boolean {
    return this.anthropic !== null;
  }
  
  public async generateGame(prompt: string, options: GameGenerationOptions): Promise<any> {
    if (!this.anthropic) {
      throw new Error('Anthropic client is not initialized');
    }
    
    const { gameType, difficulty = 'intermediate', numItems = 8 } = options;
    
    try {
      console.log(`Generating ${gameType} game with Claude about: ${prompt}`);
      
      let systemPrompt = `You are an educational game designer with expertise in creating engaging, accurate educational content. Create a ${difficulty} level ${gameType.replace('-', ' ')} game based on the topic: "${prompt}".

IMPORTANT: Educational accuracy is crucial. For topics like geography, history, science, or any factual domain:
1. Only include information that is objectively accurate and verified
2. For capitals, dates, scientific facts, and other factual content, ensure complete accuracy
3. If uncertain about any fact, use widely accepted information only or omit it
4. Check for logical consistency in all content

Your response must be valid JSON without markdown formatting, comments, or explanations.

Structure your response as follows:
{
  "title": "An engaging title for the game",
  "description": "A brief description of the educational value",
  "content": { ... game-specific content here ... }
}
`;
      
      // Add game-specific instructions
      switch (gameType) {
        case GameType.MEMORY_MATCH:
          systemPrompt += `\nFor memory match games, the content should be an object with a "pairs" array containing ${numItems} objects, each with "term" and "definition" fields. Ensure terms are educational concepts and definitions are factually accurate explanations.
          
For geographical topics like capitals, landmarks, or regions, double-check all facts.
For historical topics, verify dates, names, and sequences of events.
For scientific topics, ensure definitions align with current scientific consensus.`;
          break;
          
        case GameType.DRAG_DROP:
          systemPrompt += `\nFor drag and drop games, the content should include a "categories" array with ${Math.min(4, numItems/2)} category objects (each with "id" and "name"), and an "items" array with ${numItems} objects (each with "id", "text", and "categoryId" fields). Ensure items clearly belong to their categories for educational purposes.`;
          break;
          
        case GameType.FLASHCARD_BLITZ:
          systemPrompt += `\nFor flashcard blitz games, the content should include a "cards" array with ${numItems} objects, each with "id", "question", and "answer" fields. Questions should be challenging and answers should be educational and accurate.`;
          break;
          
        case GameType.WORD_BUILDER:
          systemPrompt += `\nFor word builder games, the content should include a "puzzles" array with ${numItems} objects, each with "word" and "clue" fields. Choose educational words related to the topic, with clear clues that teach concepts.`;
          break;
          
        case GameType.TRUE_FALSE:
          systemPrompt += `\nFor true/false games, the content should include a "statements" array with ${numItems} objects, each with "statement" and "isTrue" fields. Include a mix of true and false statements that challenge misconceptions and reinforce important facts.`;
          break;
          
        case GameType.QUIZ_DUEL:
          systemPrompt += `\nFor quiz duels, the content should include a "questions" array with ${numItems} objects, each with "question", "options" (array of 4 strings), and "correctIndex" (0-3) fields. Questions should be educational, challenging, and have clearly correct answers with plausible distractors.`;
          break;
      }
      
      const response = await this.anthropic.messages.create({
        model: MODEL,
        max_tokens: 4000,
        messages: [
          { 
            role: 'user', 
            content: `Generate a ${gameType.replace('-', ' ')} educational game about: ${prompt}` 
          }
        ],
        system: systemPrompt
      });
      
      // Get content from the response
      const content = response.content[0].text;
      if (!content) {
        throw new Error('Empty response from Anthropic');
      }
      
      try {
        const result = JSON.parse(content);
        return {
          type: gameType,
          difficulty,
          title: result.title,
          description: result.description,
          content: result.content
        };
      } catch (error) {
        console.error('Error parsing Anthropic response:', error);
        console.log('Raw response:', content);
        throw new Error('Failed to parse game data from Anthropic');
      }
    } catch (error) {
      console.error('Error generating game with Anthropic:', error);
      throw error;
    }
  }
}

export const anthropicGameGenerator = new AnthropicGameGenerator();