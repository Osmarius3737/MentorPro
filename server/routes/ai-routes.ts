import express from 'express';
import { generateContent } from '../ai-services/content-generator';
import { generateMockContent } from '../ai-services/mock-content-generator';

const aiRouter = express.Router();

// Content generation endpoint
aiRouter.post('/generate-content', async (req, res) => {
  try {
    // Try to connect to OpenAI
    await generateContent(req, res);
  } catch (error) {
    console.log("Falling back to mock content generator due to OpenAI error:", error);
    // If OpenAI fails, fall back to mock generator
    await generateMockContent(req, res);
  }
});

// Testing endpoint to check API key validity
aiRouter.post('/test-openai-connection', async (req, res) => {
  try {
    const OpenAI = require('openai');
    
    const apiKey = process.env.OPENAI_API_KEY;
    
    if (!apiKey) {
      return res.status(400).json({
        success: false,
        message: "No OpenAI API key found in environment variables"
      });
    }
    
    // Initialize OpenAI with the API key
    const openai = new OpenAI({
      apiKey: apiKey
    });
    
    // Make a simple request to check if the API key works
    const response = await openai.chat.completions.create({
      model: "gpt-3.5-turbo",
      messages: [
        { role: "system", content: "You are a helpful assistant." },
        { role: "user", content: "Hello, this is a test message to verify API connectivity." }
      ],
      max_tokens: 10
    });
    
    return res.status(200).json({
      success: true,
      message: "Successfully connected to OpenAI API",
      response_preview: response.choices[0].message.content.substring(0, 20) + "...",
      api_key_preview: `${apiKey.substring(0, 3)}...${apiKey.substring(apiKey.length - 4)}`
    });
  } catch (error) {
    console.error("Error testing OpenAI connection:", error);
    
    return res.status(500).json({
      success: false,
      message: "Failed to connect to OpenAI API",
      error: error.message,
      error_type: error.type || error.code || "unknown"
    });
  }
});

export default aiRouter;