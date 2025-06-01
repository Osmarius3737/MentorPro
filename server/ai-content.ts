import { Request, Response } from 'express';
import OpenAI from 'openai';

// Initialize OpenAI client
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

// Use a model that's more likely to be available in the API quota
const MODEL = "gpt-3.5-turbo";

// Helper function to get theme context descriptions
function getThemeContext(theme: string): string {
  switch (theme) {
    case 'pixel-rpg':
      return 'Fantasy RPG adventure with heroes, quests, XP rewards, and magical elements';
    case 'galaxy':
      return 'Space exploration with missions, star systems, cosmic discoveries, and scientific research';
    case 'dna':
      return 'Molecular biology research with lab experiments, gene analysis, and scientific discovery';
    default:
      return 'Traditional educational format with clear objectives and structured learning';
  }
}

interface ContentGenerationRequest {
  prompt: string;
  contentType: 'text' | 'quiz' | 'code' | 'flashcards' | 'lesson';
  options: {
    style?: string;
    length?: string;
    quizType?: string;
    numQuestions?: number;
    programmingLanguage?: string;
    complexity?: string;
    numFlashcards?: number;
    theme?: 'pixel-rpg' | 'galaxy' | 'dna' | 'standard';
    template?: string;
    structure?: string;
    duration?: number;
    context?: {
      courseTitle?: string;
      lessonTitle?: string;
      selectedStructure?: string;
    };
  };
}

// Generate educational content
export async function generateContent(req: Request, res: Response) {
  try {
    const { prompt, contentType, options } = req.body as ContentGenerationRequest;

    if (!prompt || !contentType) {
      return res.status(400).json({ 
        error: 'Missing required parameters: prompt and contentType are required' 
      });
    }

    // Generate different system prompts based on content type
    let systemPrompt = '';
    let responseFormat = false;

    switch (contentType) {
      case 'text':
        systemPrompt = `You are an expert educational content creator. Your task is to create high-quality ${options.length || 'medium'} length ${options.style || 'explanation'} content. 
        The content should be well-structured, engaging, and appropriate for ${options.complexity || 'intermediate'} level students.`;
        break;

      case 'quiz':
        systemPrompt = `You are an expert quiz creator for educational content. Create ${options.numQuestions || 3} high-quality ${options.quizType || 'multiple-choice'} questions.
        For each question, provide:
        1. The question text
        2. A list of options (if multiple choice)
        3. The correct answer(s)
        4. A brief explanation of why the answer is correct
        
        Format your response as a JSON array of quiz questions.`;
        responseFormat = true;
        break;

      case 'code':
        systemPrompt = `You are an expert programmer creating educational code examples in ${options.programmingLanguage || 'javascript'}.
        Create a clear, well-commented ${options.complexity || 'intermediate'} level code example.
        Include explanatory comments throughout the code to help students understand key concepts.
        If appropriate, include example usage showing how the code works.`;
        break;

      case 'flashcards':
        systemPrompt = `You are an expert creator of educational flashcards. Create ${options.numFlashcards || 5} flashcards about the topic.
        For each flashcard, provide:
        1. Front side (question/term)
        2. Back side (answer/definition)
        
        Format your response as a JSON array of flashcard objects.`;
        responseFormat = true;
        break;

      case 'lesson':
        const theme = options.theme || 'standard';
        const themeContext = getThemeContext(theme);
        systemPrompt = `You are an expert educational content creator specializing in ${theme} themed learning experiences. 
        
        Theme Context: ${themeContext}
        Template: ${options.template}
        Structure: ${options.structure}
        Difficulty: ${options.complexity || 'intermediate'}
        Duration: ${options.duration || 15} minutes
        
        Create a complete themed lesson that includes:
        1. An engaging lesson title
        2. A compelling description that fits the theme
        3. 3-5 clear learning objectives
        4. Structured lesson blocks with themed activities
        5. Assessment opportunities
        6. Estimated completion time
        
        Make the content immersive and aligned with the ${theme} theme while maintaining educational value.
        
        Return your response as a JSON object with the structure:
        {
          "title": "lesson title",
          "description": "lesson description", 
          "objectives": ["objective1", "objective2", ...],
          "blocks": [{"type": "activity", "content": "...", "xpReward": 10}],
          "estimatedTime": "15 minutes"
        }`;
        responseFormat = true;
        break;

      default:
        return res.status(400).json({ error: 'Invalid content type' });
    }

    // Call OpenAI API with appropriate prompts and formats
    let completion;
    try {
      const requestParams: any = {
        model: MODEL,
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: prompt }
        ],
        temperature: 0.7
      };
      
      // Add response_format only for JSON responses
      if (responseFormat) {
        requestParams.response_format = { type: "json_object" };
      }
      
      completion = await openai.chat.completions.create(requestParams);
    } catch (error: any) {
      console.error('OpenAI API error:', error);
      
      // Check if it's a quota exceeded error
      if (error.code === 'insufficient_quota') {
        return res.status(402).json({
          error: 'OpenAI API quota exceeded',
          message: 'The OpenAI API quota has been exceeded. The application will use local content generation instead.',
          details: error.message
        });
      }
      
      return res.status(500).json({ 
        error: 'Error calling OpenAI API', 
        details: error.message 
      });
    }

    // Process the API response based on content type
    let result: any;

    if (contentType === 'text' || contentType === 'code') {
      // For text and code, just return the raw content
      result = {
        content: completion.choices[0].message.content,
        type: contentType
      };
    } else if (contentType === 'quiz' || contentType === 'flashcards') {
      // For structured content, parse JSON
      try {
        const parsedContent = JSON.parse(completion.choices[0].message.content || '{}');
        
        // Format might be different based on the AI's output, handle common patterns
        if (contentType === 'quiz') {
          if (Array.isArray(parsedContent)) {
            result = {
              content: parsedContent,
              type: 'quiz'
            };
          } else if (parsedContent.questions && Array.isArray(parsedContent.questions)) {
            result = {
              content: parsedContent.questions,
              type: 'quiz'
            };
          } else {
            // Fallback if format is unexpected
            result = {
              content: parsedContent,
              type: 'quiz'
            };
          }
        } else { // flashcards
          if (parsedContent.cards && Array.isArray(parsedContent.cards)) {
            result = {
              content: parsedContent,
              type: 'flashcards'
            };
          } else if (Array.isArray(parsedContent)) {
            result = {
              content: { cards: parsedContent },
              type: 'flashcards'
            };
          } else {
            // Fallback if format is unexpected
            result = {
              content: { cards: Object.values(parsedContent) },
              type: 'flashcards'
            };
          }
        }
      } catch (error) {
        console.error('Error parsing JSON response:', error);
        // If JSON parsing fails, return the raw text
        result = {
          content: completion.choices[0].message.content,
          type: contentType
        };
      }
    }

    return res.status(200).json(result);
  } catch (error: any) {
    console.error('Content generation error:', error);
    return res.status(500).json({ 
      error: 'Failed to generate content', 
      details: error.message 
    });
  }
}