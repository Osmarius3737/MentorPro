import OpenAI from "openai";

// the newest OpenAI model is "gpt-4o" which was released May 13, 2024. do not change this unless explicitly requested by the user
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY, 
  dangerouslyAllowBrowser: true // Allow usage in browser environment
});

export interface DifficultyAnalysisResult {
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  confidenceScore: number;
  analysis: string;
  recommendations: string[];
}

/**
 * Analyzes content to determine its difficulty level
 * 
 * @param content The lesson content to analyze
 * @param contentType The type of content being analyzed (text, code, quiz, etc.)
 * @returns Analysis with difficulty rating and recommendations
 */
export async function analyzeDifficulty(
  content: string,
  contentType: 'text' | 'code' | 'quiz' | 'mixed' = 'mixed'
): Promise<DifficultyAnalysisResult> {
  try {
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
    const result = JSON.parse(resultText);
    
    return {
      difficulty: result.difficulty || 'intermediate',
      confidenceScore: result.confidenceScore || 0.5,
      analysis: result.analysis || 'No analysis provided',
      recommendations: result.recommendations || ['No recommendations available']
    };
  } catch (error) {
    console.error("Error analyzing content difficulty:", error);
    return {
      difficulty: 'intermediate',
      confidenceScore: 0,
      analysis: 'Analysis failed due to an error',
      recommendations: ['Try again later']
    };
  }
}

/**
 * Adjusts content to a target difficulty level
 * 
 * @param content The content to adjust
 * @param currentDifficulty Current assessed difficulty 
 * @param targetDifficulty Target difficulty level
 * @param contentType The type of content being adjusted
 * @returns Adjusted content and explanation of changes
 */
export async function adjustContentDifficulty(
  content: string,
  currentDifficulty: string,
  targetDifficulty: 'beginner' | 'intermediate' | 'advanced',
  contentType: 'text' | 'code' | 'quiz' | 'mixed' = 'mixed'
): Promise<{
  adjustedContent: string;
  changesSummary: string;
}> {
  try {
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
    const result = JSON.parse(resultText);
    
    return {
      adjustedContent: result.adjustedContent || content,
      changesSummary: result.changesSummary || 'No changes made'
    };
  } catch (error) {
    console.error("Error adjusting content difficulty:", error);
    return {
      adjustedContent: content,
      changesSummary: 'Adjustment failed due to an error'
    };
  }
}

export default {
  analyzeDifficulty,
  adjustContentDifficulty
};