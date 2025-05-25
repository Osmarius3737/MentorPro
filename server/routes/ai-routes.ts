import { Request, Response, Router } from 'express';
import openAIService from '../openai-service';
import { requireAuth } from '../auth';

// Create a router for AI-related routes
const aiRouter = Router();

// Route for the study companion chatbot
aiRouter.post('/study-companion', requireAuth, async (req: Request, res: Response) => {
  try {
    // Extract data from request
    const { 
      message, 
      chatHistory = [], 
      courseContext, 
      lessonContext 
    } = req.body;

    // Validate request
    if (!message) {
      return res.status(400).json({ error: 'Message is required' });
    }

    // Call OpenAI service
    const response = await openAIService.chatWithStudyCompanion(
      message,
      chatHistory,
      courseContext,
      lessonContext
    );

    // Return response
    return res.status(200).json({ response });
  } catch (error) {
    console.error('Error in study companion API:', error);
    return res.status(500).json({ 
      error: 'An error occurred while processing your request',
      details: error instanceof Error ? error.message : String(error)
    });
  }
});

export default aiRouter;