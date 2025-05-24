import express from 'express';
import { generateContent } from '../ai-services/content-generator';

const aiRouter = express.Router();

// Content generation endpoint
aiRouter.post('/generate-content', generateContent);

export default aiRouter;