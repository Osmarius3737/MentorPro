import OpenAI from 'openai';

// Initialize OpenAI with API key
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});

// the newest OpenAI model is "gpt-4o" which was released May 13, 2024. do not change this unless explicitly requested by the user

export interface ExplanationResult {
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  simplifiedExplanation: string;
  keyPoints: string[];
  confidenceScore: number;
  illustration: 'lightbulb' | 'book' | 'text' | 'brain' | 'sparkles';
}

/**
 * Explains complex content in simpler terms with visual suggestions
 * 
 * @param content The content to explain
 * @param contentType The type of content (text, code, quiz, mixed)
 * @returns Simplified explanation with difficulty assessment and visual cues
 */
export async function explainComplexity(
  content: string,
  contentType: 'text' | 'code' | 'quiz' | 'mixed' = 'mixed'
): Promise<ExplanationResult> {
  try {
    const prompt = `
      Please analyze and explain the following ${contentType} content in simpler terms for educational purposes.
      
      Content:
      """
      ${content}
      """
      
      Provide a response with:
      1. Difficulty level assessment (beginner, intermediate, or advanced)
      2. A simplified explanation in plain language that a younger student could understand
      3. 3-5 key points that summarize the content
      4. A confidence score (0.0 to 1.0) for your assessment
      5. A suggestion for an illustration that would help explain this content. Choose one of: 'lightbulb', 'book', 'text', 'brain', or 'sparkles'
      
      Output the result as a valid JSON object with the following structure:
      {
        "difficulty": "beginner|intermediate|advanced",
        "simplifiedExplanation": "simplified explanation text here",
        "keyPoints": ["key point 1", "key point 2", "key point 3"],
        "confidenceScore": float between 0 and 1,
        "illustration": "one of: lightbulb, book, text, brain, sparkles"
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
      simplifiedExplanation: result.simplifiedExplanation || 'No simplified explanation available',
      keyPoints: result.keyPoints || ['No key points provided'],
      confidenceScore: result.confidenceScore || 0.7,
      illustration: result.illustration || 'lightbulb'
    };
  } catch (error) {
    console.error("Error explaining content complexity:", error);
    
    // Return fallback response when API fails
    return {
      difficulty: 'intermediate',
      simplifiedExplanation: 'Unable to generate explanation at this time.',
      keyPoints: ['Please try again later'],
      confidenceScore: 0.5,
      illustration: 'lightbulb'
    };
  }
}

export default {
  explainComplexity
};