import { Request, Response } from 'express';
import openAIService from '../openai-service';

// Types for content generation
export interface ContentGenerationOptions {
  style?: string;
  length?: string;
  quizType?: string;
  numQuestions?: number;
  programmingLanguage?: string;
  complexity?: string;
  numFlashcards?: number;
  difficulty?: string;
}

export interface ContentGenerationRequest {
  prompt: string;
  contentType: 'text' | 'quiz' | 'code' | 'flashcards' | 'shadowing-practice' | 'dictation' | 'rephrase-builder' | 'dialogue-simulator' | 'scenario-builder';
  options: ContentGenerationOptions;
}

/**
 * Generate educational content using OpenAI
 */
export async function generateContent(req: Request, res: Response) {
  try {
    const { prompt, contentType, options } = req.body as ContentGenerationRequest;

    if (!prompt || !contentType) {
      return res.status(400).json({ 
        error: 'Missing required parameters: prompt and contentType are required' 
      });
    }

    // Check if OpenAI service is available
    if (!openAIService.isInitialized()) {
      return res.status(503).json({ 
        error: 'OpenAI service not available',
        message: 'The OpenAI API is not configured properly. Please check your API key.'
      });
    }

    // Create a specific system prompt based on the content type
    let systemPrompt = '';
    let isJsonResponse = false;

    switch (contentType) {
      case 'text':
        systemPrompt = createTextSystemPrompt(options);
        break;
      case 'quiz':
        systemPrompt = createQuizSystemPrompt(options);
        isJsonResponse = true;
        break;
      case 'code':
        systemPrompt = createCodeSystemPrompt(options);
        break;
      case 'flashcards':
        systemPrompt = createFlashcardSystemPrompt(options);
        isJsonResponse = true;
        break;
      case 'shadowing-practice':
        systemPrompt = createShadowingPracticeSystemPrompt(options);
        isJsonResponse = true;
        break;
      case 'dictation':
        systemPrompt = createDictationSystemPrompt(options);
        isJsonResponse = true;
        break;
      case 'rephrase-builder':
        systemPrompt = createRephraseBuilderSystemPrompt(options);
        isJsonResponse = true;
        break;
      case 'dialogue-simulator':
        systemPrompt = createDialogueSimulatorSystemPrompt(options);
        isJsonResponse = true;
        break;
      case 'scenario-builder':
        systemPrompt = createScenarioBuilderSystemPrompt(options);
        isJsonResponse = true;
        break;
      default:
        return res.status(400).json({ error: `Unsupported content type: ${contentType}` });
    }

    // Generate content with OpenAI
    const generatedContent = await openAIService.generateContent(
      prompt,
      systemPrompt,
      isJsonResponse
    );

    // Process and return the generated content
    let result: any;
    
    if (contentType === 'text' || contentType === 'code') {
      // For text content, clean up any HTML that might have slipped through
      let cleanContent = generatedContent;
      if (contentType === 'text') {
        cleanContent = cleanUpHtmlFromText(generatedContent);
      }
      
      result = {
        content: cleanContent,
        type: contentType
      };
    } else {
      // For all other structured content types (quiz, flashcards, practice blocks), parse the JSON
      try {
        const parsedContent = JSON.parse(generatedContent);
        
        if (contentType === 'quiz') {
          const formattedQuizContent = formatQuizContent(parsedContent);
          result = {
            content: formattedQuizContent,
            type: 'quiz'
          };
        } else if (contentType === 'flashcards') {
          const formattedFlashcardContent = formatFlashcardContent(parsedContent);
          result = {
            content: formattedFlashcardContent,
            type: 'flashcards'
          };
        } else {
          // For practice blocks, return the parsed JSON directly
          result = {
            content: parsedContent,
            type: contentType
          };
        }
      } catch (error) {
        console.error('Error parsing OpenAI JSON response:', error);
        // If JSON parsing fails, return the raw text with an error flag
        result = {
          content: generatedContent,
          type: contentType,
          parseError: true
        };
      }
    }

    return res.status(200).json(result);
  } catch (error: any) {
    console.error('Content generation error:', error);
    
    // Handle OpenAI specific errors
    if (error.status === 429) {
      return res.status(429).json({
        error: 'OpenAI API rate limit exceeded',
        message: 'The API rate limit has been reached. Please try again later.',
        details: error.message
      });
    }
    
    // Handle quota errors
    if (error.code === 'insufficient_quota') {
      return res.status(402).json({
        error: 'OpenAI API quota exceeded',
        message: 'The OpenAI API quota has been exceeded.',
        details: error.message
      });
    }
    
    return res.status(500).json({ 
      error: 'Failed to generate content', 
      message: error.message
    });
  }
}

// Helper functions to create system prompts
function createTextSystemPrompt(options: ContentGenerationOptions): string {
  const style = options.style || 'explanation';
  const length = options.length || 'medium';
  const difficulty = options.difficulty || 'intermediate';
  
  return `You are an expert educational content creator. Create ${length} length educational ${style} content at ${difficulty} level.

CRITICAL FORMATTING RULES:
- Use only plain text - absolutely NO HTML tags, NO markdown, NO special formatting
- Write normal sentences with proper punctuation
- Use regular paragraphs separated by line breaks
- Make content readable and engaging for students
- Focus on clear explanations and educational value

Do not use any tags like <h1>, <p>, <strong>, <em>, <br>, <div> etc. Write as if you're writing a normal text document.`;
}

// Helper function to clean up HTML from text content
function cleanUpHtmlFromText(text: string): string {
  // Remove HTML tags completely
  let cleanText = text.replace(/<[^>]*>/g, '');
  
  // Clean up common HTML entities
  cleanText = cleanText.replace(/&amp;/g, '&');
  cleanText = cleanText.replace(/&lt;/g, '<');
  cleanText = cleanText.replace(/&gt;/g, '>');
  cleanText = cleanText.replace(/&quot;/g, '"');
  cleanText = cleanText.replace(/&#39;/g, "'");
  cleanText = cleanText.replace(/&nbsp;/g, ' ');
  
  // Clean up excessive whitespace and line breaks
  cleanText = cleanText.replace(/\s+/g, ' ').trim();
  cleanText = cleanText.replace(/\. +/g, '. ');
  
  return cleanText;
}

function createQuizSystemPrompt(options: ContentGenerationOptions): string {
  const quizType = options.quizType || 'multiple-choice';
  const numQuestions = options.numQuestions || 3;
  const difficulty = options.difficulty || 'intermediate';
  
  return `You are an expert quiz creator for educational content. Create exactly ${numQuestions} high-quality ${quizType} questions at a ${difficulty} level.
  For each question, provide:
  1. The question text
  2. An array of options (4 choices for multiple choice)
  3. Mark which option is correct
  4. A brief explanation of why the answer is correct
  
  Format your response as a JSON array of quiz question objects with the following structure:
  [
    {
      "question": "Question text here?",
      "options": [
        {"id": "a1", "text": "Option 1", "isCorrect": false},
        {"id": "a2", "text": "Option 2", "isCorrect": true},
        {"id": "a3", "text": "Option 3", "isCorrect": false},
        {"id": "a4", "text": "Option 4", "isCorrect": false}
      ],
      "explanation": "Explanation of the correct answer"
    }
  ]`;
}

function createCodeSystemPrompt(options: ContentGenerationOptions): string {
  const language = options.programmingLanguage || 'javascript';
  const complexity = options.complexity || 'intermediate';
  
  return `You are an expert programmer creating educational code examples in ${language}.
  Create a clear, well-commented ${complexity} level code example.
  Include explanatory comments throughout the code to help students understand key concepts.
  If appropriate, include example usage showing how the code works.
  The code should be practical, follow best practices, and be free of errors.
  Format the code for proper display, with appropriate indentation and structure.`;
}

function createFlashcardSystemPrompt(options: ContentGenerationOptions): string {
  const numFlashcards = options.numFlashcards || 5;
  const difficulty = options.difficulty || 'intermediate';
  
  return `You are an expert creator of educational flashcards. Create exactly ${numFlashcards} flashcards at a ${difficulty} level.
  For each flashcard, provide:
  1. Front side (question/term)
  2. Back side (answer/definition)
  
  Format your response as a JSON object with the following structure:
  {
    "cards": [
      {"id": "card1", "front": "Question or term", "back": "Answer or definition"},
      {"id": "card2", "front": "Question or term", "back": "Answer or definition"}
    ]
  }`;
}

function createShadowingPracticeSystemPrompt(options: ContentGenerationOptions): string {
  const difficulty = options.difficulty || 'intermediate';
  
  return `You are an expert language learning content creator specializing in shadowing practice exercises. Create 5 educational sentences for shadowing practice at a ${difficulty} level.
  
  Format your response as a JSON object with the following structure:
  {
    "sentences": [
      {"id": "sent1", "text": "Practice sentence 1 here.", "difficulty": "${difficulty}"},
      {"id": "sent2", "text": "Practice sentence 2 here.", "difficulty": "${difficulty}"},
      {"id": "sent3", "text": "Practice sentence 3 here.", "difficulty": "${difficulty}"},
      {"id": "sent4", "text": "Practice sentence 4 here.", "difficulty": "${difficulty}"},
      {"id": "sent5", "text": "Practice sentence 5 here.", "difficulty": "${difficulty}"}
    ]
  }`;
}

function createDictationSystemPrompt(options: ContentGenerationOptions): string {
  const difficulty = options.difficulty || 'intermediate';
  
  return `You are an expert language learning content creator specializing in dictation exercises. Create 5 dictation exercises at a ${difficulty} level.
  
  Format your response as a JSON object with the following structure:
  {
    "exercises": [
      {"id": "ex1", "text": "Dictation text 1", "target": "Full sentence to dictate 1"},
      {"id": "ex2", "text": "Dictation text 2", "target": "Full sentence to dictate 2"},
      {"id": "ex3", "text": "Dictation text 3", "target": "Full sentence to dictate 3"},
      {"id": "ex4", "text": "Dictation text 4", "target": "Full sentence to dictate 4"},
      {"id": "ex5", "text": "Dictation text 5", "target": "Full sentence to dictate 5"}
    ]
  }`;
}

function createRephraseBuilderSystemPrompt(options: ContentGenerationOptions): string {
  const difficulty = options.difficulty || 'intermediate';
  
  return `You are an expert language learning content creator specializing in rephrase building exercises. Create 5 rephrase challenges at a ${difficulty} level.
  
  Format your response as a JSON object with the following structure:
  {
    "challenges": [
      {"id": "reph1", "original": "Original sentence 1", "target": "Target rephrase 1", "hint": "Grammar hint 1"},
      {"id": "reph2", "original": "Original sentence 2", "target": "Target rephrase 2", "hint": "Grammar hint 2"},
      {"id": "reph3", "original": "Original sentence 3", "target": "Target rephrase 3", "hint": "Grammar hint 3"},
      {"id": "reph4", "original": "Original sentence 4", "target": "Target rephrase 4", "hint": "Grammar hint 4"},
      {"id": "reph5", "original": "Original sentence 5", "target": "Target rephrase 5", "hint": "Grammar hint 5"}
    ]
  }`;
}

function createDialogueSimulatorSystemPrompt(options: ContentGenerationOptions): string {
  const difficulty = options.difficulty || 'intermediate';
  
  return `You are an expert language learning content creator specializing in dialogue simulation exercises. Create a realistic dialogue scenario at a ${difficulty} level.
  
  Format your response as a JSON object with the following structure:
  {
    "dialogue": {
      "scenario": "Brief description of the situation",
      "exchanges": [
        {"speaker": "A", "text": "Dialogue line 1"},
        {"speaker": "B", "text": "Dialogue line 2"},
        {"speaker": "A", "text": "Dialogue line 3"},
        {"speaker": "B", "text": "Dialogue line 4"}
      ]
    }
  }`;
}

function createScenarioBuilderSystemPrompt(options: ContentGenerationOptions): string {
  const difficulty = options.difficulty || 'intermediate';
  
  return `You are an expert language learning content creator specializing in scenario building exercises. Create an interactive scenario at a ${difficulty} level.
  
  Format your response as a JSON object with the following structure:
  {
    "scenario": {
      "title": "Scenario title",
      "description": "Detailed scenario description",
      "steps": [
        {"id": "step1", "description": "What happens in step 1", "action": "Action required"},
        {"id": "step2", "description": "What happens in step 2", "action": "Action required"},
        {"id": "step3", "description": "What happens in step 3", "action": "Action required"}
      ]
    }
  }`;
}

// Helper functions to format the parsed JSON responses
function formatQuizContent(parsedContent: any): any[] {
  // Handle different possible structures from OpenAI
  if (Array.isArray(parsedContent)) {
    return parsedContent.map((question, index) => {
      // Ensure each question has the required fields
      if (!question.options) {
        question.options = [];
      }
      
      // Ensure each option has an ID
      question.options = question.options.map((option: any, optIndex: number) => {
        if (!option.id) {
          option.id = `opt_${Date.now()}_${optIndex}`;
        }
        return option;
      });
      
      return question;
    });
  } else if (parsedContent.questions && Array.isArray(parsedContent.questions)) {
    return formatQuizContent(parsedContent.questions);
  } else {
    // If format is unexpected, create a simple structure
    return [{
      question: "Could not parse the generated quiz properly.",
      options: [
        { id: `opt_${Date.now()}_1`, text: 'Option 1', isCorrect: false },
        { id: `opt_${Date.now()}_2`, text: 'Option 2', isCorrect: false }
      ],
      explanation: "Please try generating a quiz again."
    }];
  }
}

function formatFlashcardContent(parsedContent: any): any {
  // Handle different possible structures from OpenAI
  if (parsedContent.cards && Array.isArray(parsedContent.cards)) {
    // Make sure each card has an ID
    const cards = parsedContent.cards.map((card: any, index: number) => {
      if (!card.id) {
        card.id = `card_${Date.now()}_${index}`;
      }
      return card;
    });
    
    return { cards };
  } else if (Array.isArray(parsedContent)) {
    // If we just got an array, wrap it in a cards object
    const cards = parsedContent.map((card: any, index: number) => {
      if (!card.id) {
        card.id = `card_${Date.now()}_${index}`;
      }
      return card;
    });
    
    return { cards };
  } else {
    // If format is unexpected, create a simple structure
    return {
      cards: [
        { id: `card_${Date.now()}_1`, front: "Could not parse flashcards properly.", back: "Please try generating flashcards again." }
      ]
    };
  }
}