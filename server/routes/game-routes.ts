import { Router, Request, Response } from 'express';
import { gameGenerator, GameType } from '../ai-services/game-generator';
import { requireAuth } from '../auth';

const gameRouter = Router();

/**
 * Generate an educational game based on the provided prompt and options
 */
gameRouter.post('/generate', async (req: Request, res: Response) => {
  try {
    console.log('Game generation request body:', req.body);
    
    let { prompt, gameType, difficulty, numItems } = req.body;
    
    if (!prompt) {
      return res.status(400).json({ 
        success: false, 
        message: 'Prompt is required' 
      });
    }
    
    // Make sure we have a valid game type
    const validGameType = Object.values(GameType).find(type => 
      type === gameType || type.toLowerCase() === gameType.toLowerCase()
    ) || GameType.MEMORY_MATCH;
    
    // Make sure we have a valid difficulty
    const validDifficulty = ['beginner', 'intermediate', 'advanced'].includes(difficulty) 
      ? difficulty 
      : 'intermediate';
    
    // Make sure numItems is a valid number
    const validNumItems = typeof numItems === 'number' && numItems > 0 && numItems <= 20 
      ? numItems 
      : 8;
    
    console.log('Validated game generation request:', { 
      prompt, 
      gameType: validGameType, 
      difficulty: validDifficulty, 
      numItems: validNumItems 
    });
    
    // Use the game generator with validated inputs
    const game = await gameGenerator.generateGame(prompt, {
      gameType: validGameType as GameType,
      difficulty: validDifficulty as 'beginner' | 'intermediate' | 'advanced',
      numItems: validNumItems
    });
    
    return res.status(200).json({
      success: true,
      game
    });
  } catch (error: any) {
    console.error('Error generating educational game:', error);
    return res.status(500).json({ 
      success: false, 
      message: error.message || 'Failed to generate educational game' 
    });
  }
});

/**
 * Get available game types
 */
gameRouter.get('/types', async (_req: Request, res: Response) => {
  try {
    const gameTypes = Object.values(GameType).map(type => ({
      id: type,
      name: type.split('-').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' '),
      description: getGameTypeDescription(type as GameType)
    }));
    
    return res.status(200).json({
      success: true,
      gameTypes
    });
  } catch (error: any) {
    console.error('Error getting game types:', error);
    return res.status(500).json({ 
      success: false, 
      message: error.message || 'Failed to get game types' 
    });
  }
});

function getGameTypeDescription(gameType: GameType): string {
  switch (gameType) {
    case GameType.MEMORY_MATCH:
      return 'Match pairs of related terms and definitions by flipping cards.';
    case GameType.DRAG_DROP:
      return 'Sort items into their correct categories by dragging and dropping.';
    case GameType.FLASHCARD_BLITZ:
      return 'Answer flashcards quickly before the timer runs out.';
    case GameType.WORD_BUILDER:
      return 'Solve word puzzles related to the topic using provided clues.';
    case GameType.TRUE_FALSE:
      return 'Determine whether statements about the topic are true or false.';
    case GameType.QUIZ_DUEL:
      return 'Challenge yourself or others to a multiple-choice quiz competition.';
    default:
      return 'Educational game to enhance learning and retention.';
  }
}

export default gameRouter;