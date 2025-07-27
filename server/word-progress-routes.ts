import express, { Router, Request, Response } from 'express';
import { WordProgressService } from './word-progress-service';
import { updateWordProgressSchema, dashboardResponseSchema } from '../shared/word-progress-schema';
import { z } from 'zod';

export function registerWordProgressRoutes(app: express.Express) {
  const apiRouter = Router();

  // GET /api/word-progress/:languageId - Get user's word progress for a language
  apiRouter.get('/word-progress/:languageId', async (req: Request, res: Response) => {
    try {
      const { languageId } = req.params;
      const userId = '123456'; // TODO: Get from session/auth
      
      const progress = await WordProgressService.getUserWordProgress(userId, languageId);
      res.json(progress);
    } catch (error) {
      console.error('Error getting word progress:', error);
      res.status(500).json({ success: false, error: 'Failed to get word progress' });
    }
  });

  // GET /api/word-progress/:languageId/review - Get words due for review
  apiRouter.get('/word-progress/:languageId/review', async (req: Request, res: Response) => {
    try {
      const { languageId } = req.params;
      const userId = '123456'; // TODO: Get from session/auth
      const limit = parseInt(req.query.limit as string) || 20;
      
      const wordsForReview = await WordProgressService.getWordsForReview(userId, languageId, limit);
      res.json(wordsForReview);
    } catch (error) {
      console.error('Error getting words for review:', error);
      res.status(500).json({ success: false, error: 'Failed to get words for review' });
    }
  });

  // POST /api/word-progress/update - Update word progress based on user response
  apiRouter.post('/word-progress/update', async (req: Request, res: Response) => {
    try {
      const updateData = updateWordProgressSchema.parse(req.body);
      
      const updatedProgress = await WordProgressService.updateWordProgress(updateData);
      res.json({ success: true, progress: updatedProgress });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ success: false, error: 'Invalid request data', details: error.errors });
      }
      
      console.error('Error updating word progress:', error);
      res.status(500).json({ success: false, error: 'Failed to update word progress' });
    }
  });

  // GET /api/dashboard/:languageId - Get dashboard data for a language
  apiRouter.get('/dashboard/:languageId', async (req: Request, res: Response) => {
    try {
      const { languageId } = req.params;
      const userId = '123456'; // TODO: Get from session/auth
      
      const dashboardData = await WordProgressService.getDashboardData(userId, languageId);
      res.json(dashboardData);
    } catch (error) {
      console.error('Error getting dashboard data:', error);
      res.status(500).json({ success: false, error: 'Failed to get dashboard data' });
    }
  });

  // POST /api/words - Add a new word to the system
  apiRouter.post('/words', async (req: Request, res: Response) => {
    try {
      const { text, languageId, definition, category, difficulty } = req.body;
      
      if (!text || !languageId) {
        return res.status(400).json({ success: false, error: 'Text and languageId are required' });
      }
      
      const newWord = await WordProgressService.addWord(text, languageId, definition, category, difficulty);
      res.json({ success: true, word: newWord });
    } catch (error) {
      console.error('Error adding word:', error);
      res.status(500).json({ success: false, error: 'Failed to add word' });
    }
  });

  // GET /api/words/:languageId - Get words for a language
  apiRouter.get('/words/:languageId', async (req: Request, res: Response) => {
    try {
      const { languageId } = req.params;
      const category = req.query.category as string;
      const limit = parseInt(req.query.limit as string) || 100;
      
      const words = await WordProgressService.getWordsByLanguage(languageId, category, limit);
      res.json(words);
    } catch (error) {
      console.error('Error getting words:', error);
      res.status(500).json({ success: false, error: 'Failed to get words' });
    }
  });

  // Bulk word import endpoint
  apiRouter.post('/words/bulk-import', async (req: Request, res: Response) => {
    try {
      const { languageId, words } = req.body;
      
      if (!languageId || !Array.isArray(words)) {
        return res.status(400).json({ success: false, error: 'LanguageId and words array are required' });
      }
      
      const results = [];
      for (const wordData of words) {
        try {
          const newWord = await WordProgressService.addWord(
            wordData.text,
            languageId,
            wordData.definition,
            wordData.category,
            wordData.difficulty
          );
          results.push({ success: true, word: newWord });
        } catch (error) {
          results.push({ success: false, error: `Failed to add word: ${wordData.text}` });
        }
      }
      
      res.json({ success: true, results });
    } catch (error) {
      console.error('Error bulk importing words:', error);
      res.status(500).json({ success: false, error: 'Failed to bulk import words' });
    }
  });

  app.use('/api', apiRouter);
}

// Sample Persian words for testing
export const samplePersianWords = [
  { text: 'سلام', definition: 'Hello, greeting', category: 'greetings', difficulty: 1 },
  { text: 'خوب', definition: 'Good, well', category: 'adjectives', difficulty: 1 },
  { text: 'بد', definition: 'Bad', category: 'adjectives', difficulty: 1 },
  { text: 'آب', definition: 'Water', category: 'nouns', difficulty: 1 },
  { text: 'نان', definition: 'Bread', category: 'food', difficulty: 1 },
  { text: 'خانه', definition: 'House, home', category: 'nouns', difficulty: 2 },
  { text: 'مدرسه', definition: 'School', category: 'nouns', difficulty: 2 },
  { text: 'کتاب', definition: 'Book', category: 'nouns', difficulty: 2 },
  { text: 'رفتن', definition: 'To go', category: 'verbs', difficulty: 2 },
  { text: 'آمدن', definition: 'To come', category: 'verbs', difficulty: 2 },
  { text: 'خواندن', definition: 'To read', category: 'verbs', difficulty: 3 },
  { text: 'نوشتن', definition: 'To write', category: 'verbs', difficulty: 3 },
  { text: 'فهمیدن', definition: 'To understand', category: 'verbs', difficulty: 3 },
  { text: 'دانستن', definition: 'To know', category: 'verbs', difficulty: 3 },
  { text: 'زیبا', definition: 'Beautiful', category: 'adjectives', difficulty: 2 }
];

export const sampleEnglishWords = [
  { text: 'hello', definition: 'A greeting', category: 'greetings', difficulty: 1 },
  { text: 'good', definition: 'Positive, well', category: 'adjectives', difficulty: 1 },
  { text: 'bad', definition: 'Negative, poor', category: 'adjectives', difficulty: 1 },
  { text: 'water', definition: 'H2O, liquid', category: 'nouns', difficulty: 1 },
  { text: 'bread', definition: 'Baked food', category: 'food', difficulty: 1 },
  { text: 'house', definition: 'Building for living', category: 'nouns', difficulty: 2 },
  { text: 'school', definition: 'Educational institution', category: 'nouns', difficulty: 2 },
  { text: 'book', definition: 'Written work', category: 'nouns', difficulty: 2 },
  { text: 'go', definition: 'To move, travel', category: 'verbs', difficulty: 2 },
  { text: 'come', definition: 'To approach', category: 'verbs', difficulty: 2 },
  { text: 'read', definition: 'To interpret text', category: 'verbs', difficulty: 3 },
  { text: 'write', definition: 'To create text', category: 'verbs', difficulty: 3 },
  { text: 'understand', definition: 'To comprehend', category: 'verbs', difficulty: 3 },
  { text: 'know', definition: 'To be aware of', category: 'verbs', difficulty: 3 },
  { text: 'beautiful', definition: 'Aesthetically pleasing', category: 'adjectives', difficulty: 2 }
];