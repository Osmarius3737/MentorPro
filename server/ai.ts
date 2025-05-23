import OpenAI from "openai";
import { Request, Response } from "express";

// the newest OpenAI model is "gpt-4o" which was released May 13, 2024
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});

export interface DifficultyAnalysisResult {
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  confidenceScore: number;
  analysis: string;
  recommendations: string[];
}

export interface ContentAdjustmentResult {
  adjustedContent: string;
  changesSummary: string;
}

// API endpoint handler to analyze content difficulty
export async function analyzeContentDifficulty(req: Request, res: Response) {
  try {
    const { content, contentType = 'mixed' } = req.body;

    if (!content) {
      return res.status(400).json({ error: 'Content is required' });
    }

    const prompt = `
      Please analyze the following ${contentType} content and determine its difficulty level.
      
      Content:
      """
      ${content}
      """
      
      Provide a detailed analysis with:
      1. Difficulty level (beginner, intermediate, or advanced)
      2. Confidence score (0.0 to 1.0) for your assessment
      3. Brief analysis explaining why you assigned this difficulty level
      4. 2-3 specific recommendations for adjusting the difficulty if needed
      
      Output the result as a valid JSON object with the following structure:
      {
        "difficulty": "beginner|intermediate|advanced",
        "confidenceScore": float between 0 and 1,
        "analysis": "string explanation",
        "recommendations": ["recommendation1", "recommendation2"]
      }
    `;

    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [{ role: "user", content: prompt }],
      response_format: { type: "json_object" }
    });

    const resultText = response.choices[0].message.content || '{}';
    let result;
    
    try {
      result = JSON.parse(resultText);
    } catch (error) {
      console.error("Error parsing OpenAI response:", error);
      return res.status(500).json({ error: 'Invalid response from AI service' });
    }
    
    return res.json({
      difficulty: result.difficulty || 'intermediate',
      confidenceScore: result.confidenceScore || 0.5,
      analysis: result.analysis || 'No analysis provided',
      recommendations: result.recommendations || ['No recommendations available']
    });
  } catch (error) {
    console.error("Error analyzing content difficulty:", error);
    return res.status(500).json({ error: 'Failed to analyze content difficulty' });
  }
}

// API endpoint handler to adjust content difficulty
export async function adjustContentDifficulty(req: Request, res: Response) {
  try {
    const { content, currentDifficulty, targetDifficulty, contentType = 'mixed' } = req.body;

    if (!content) {
      return res.status(400).json({ error: 'Content is required' });
    }

    if (!currentDifficulty) {
      return res.status(400).json({ error: 'Current difficulty is required' });
    }

    if (!targetDifficulty) {
      return res.status(400).json({ error: 'Target difficulty is required' });
    }

    const prompt = `
      Please adjust the following ${contentType} content from ${currentDifficulty} level to ${targetDifficulty} level.
      
      Original Content:
      """
      ${content}
      """
      
      Make appropriate modifications to adjust the difficulty while preserving the core learning objectives.
      If increasing difficulty, add more complex concepts, reduce hand-holding, and use more advanced terminology.
      If decreasing difficulty, add more explanations, simplify language, provide examples, and break down complex concepts.
      
      Output the result as a valid JSON object with the following structure:
      {
        "adjustedContent": "the modified content",
        "changesSummary": "brief explanation of changes made"
      }
    `;

    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [{ role: "user", content: prompt }],
      response_format: { type: "json_object" }
    });

    const resultText = response.choices[0].message.content || '{}';
    let result;
    
    try {
      result = JSON.parse(resultText);
    } catch (error) {
      console.error("Error parsing OpenAI response:", error);
      return res.status(500).json({ error: 'Invalid response from AI service' });
    }
    
    return res.json({
      adjustedContent: result.adjustedContent || content,
      changesSummary: result.changesSummary || 'No changes made'
    });
  } catch (error) {
    console.error("Error adjusting content difficulty:", error);
    return res.status(500).json({ error: 'Failed to adjust content difficulty' });
  }
}