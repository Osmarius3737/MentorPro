import { Request, Response } from 'express';
import OpenAI from 'openai';

// Initialize OpenAI client
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

// AI Model configurations with pricing
const AI_MODELS = {
  'gpt-3.5-turbo': { 
    name: 'gpt-3.5-turbo', 
    provider: 'openai', 
    capabilities: ['text', 'code'],
    costPerToken: 0.0035,
    mentorCoins: { flashcard: 2, quiz: 7, text: 18, lesson: 44 }
  },
  'gpt-4-turbo': { 
    name: 'gpt-4-turbo', 
    provider: 'openai', 
    capabilities: ['text', 'code', 'analysis'],
    costPerToken: 0.04,
    mentorCoins: { flashcard: 20, quiz: 80, text: 200, lesson: 500 }
  },
  'gpt-4': { 
    name: 'gpt-4', 
    provider: 'openai', 
    capabilities: ['text', 'code', 'analysis'],
    costPerToken: 0.09,
    mentorCoins: { flashcard: 45, quiz: 180, text: 450, lesson: 1125 }
  }
};

interface AdvancedAIRequest {
  command: string;
  model: string;
  settings: {
    creativity: number;
    technicalDepth: string;
    outputLength: string;
    autoFormat: boolean;
    generateMultipleLevels: boolean;
    addEmojiVisuals: boolean;
    // Enhanced options
    contentLanguage: string;
    writingStyle: string;
    textBlockLength: string;
    flashcardCount: number;
    quizQuestionCount: number;
    includeExamples: boolean;
    difficultyLevel: string;
    contentTone: string;
  };
  context?: {
    title?: string;
    description?: string;
    existingBlocks?: number;
    courseId?: number;
  };
}

interface AIResponse {
  content: any;
  blockType: string;
  confidence: number;
  suggestions: string[];
  metadata: {
    model: string;
    processingTime: number;
    tokensUsed?: number;
  };
}

// Parse AI command to determine content type and parameters
function parseAICommand(command: string): {
  contentType: string;
  parameters: Record<string, any>;
  subject: string;
} {
  if (!command || typeof command !== 'string') {
    return {
      contentType: 'text',
      parameters: {},
      subject: 'general topic'
    };
  }

  const trimmedCommand = command.trim();
  const lowerCommand = trimmedCommand.toLowerCase();
  
  // Content type detection patterns - improved to handle direct topic input
  const patterns = {
    flashcards: /(?:(\d+)\s+)?(flashcards?|cards?)\s+(?:about|on|for)\s+(.+)/i,
    quiz: /(?:(\d+)\s+)?(quiz|questions?|mcq)\s+(?:about|on|for)\s+(.+)/i,
    code: /(code|programming|script|function)\s+(?:example|for|about)\s+(.+)/i,
    text: /(explain|describe|write about|create content)\s+(.+)/i,
    'knowledge-graph': /(mind map|concept map|knowledge graph)\s+(?:for|about)\s+(.+)/i
  };

  for (const [type, pattern] of Object.entries(patterns)) {
    const match = trimmedCommand.match(pattern);
    if (match) {
      let subject = '';
      let quantity = getDefaultQuantity(type);
      
      if (type === 'flashcards' || type === 'quiz') {
        quantity = match[1] ? parseInt(match[1]) : getDefaultQuantity(type);
        subject = match[3] || match[2];
      } else {
        subject = match[2] || match[1];
      }
      
      return {
        contentType: type,
        parameters: { quantity, subject: subject?.trim() || trimmedCommand },
        subject: subject?.trim() || trimmedCommand
      };
    }
  }

  // If no pattern matches, treat the entire command as the subject for text content
  return {
    contentType: 'text',
    parameters: { subject: trimmedCommand },
    subject: trimmedCommand
  };
}

function getDefaultQuantity(contentType: string): number {
  switch (contentType) {
    case 'flashcards': return 5;
    case 'quiz': return 3;
    default: return 1;
  }
}

// Generate system prompt based on settings and content type
function buildSystemPrompt(request: AdvancedAIRequest, contentType: string, parameters: any): string {
  const { 
    creativity, technicalDepth, outputLength, autoFormat, addEmojiVisuals,
    contentLanguage, writingStyle, textBlockLength, flashcardCount, 
    quizQuestionCount, includeExamples, difficultyLevel, contentTone
  } = request.settings;
  
  let basePrompt = `You are an expert educational content creator with advanced AI capabilities. `;
  
  // Language specification
  const languageMap: Record<string, string> = {
    'en': 'English',
    'es': 'Spanish',
    'fr': 'French', 
    'de': 'German',
    'it': 'Italian',
    'pl': 'Polish',
    'pt': 'Portuguese',
    'ru': 'Russian',
    'zh': 'Chinese',
    'ja': 'Japanese'
  };
  
  const targetLanguage = languageMap[contentLanguage] || 'English';
  basePrompt += `Create all content in ${targetLanguage}. `;
  
  // Writing style adaptation
  const styleGuide: Record<string, string> = {
    'educational': 'Use clear, instructional language that facilitates learning',
    'conversational': 'Write in a friendly, approachable conversational tone',
    'academic': 'Employ formal academic language with precise terminology',
    'simple': 'Use simple, clear language that is easy to understand',
    'engaging': 'Create fun, engaging content that captures attention',
    'professional': 'Maintain a professional, authoritative tone'
  };
  
  basePrompt += `${styleGuide[writingStyle] || styleGuide.educational}. `;
  
  // Content tone
  const toneGuide: Record<string, string> = {
    'neutral': 'Maintain a balanced, objective tone',
    'friendly': 'Use a warm, welcoming approach',
    'formal': 'Keep a respectful, formal tone',
    'enthusiastic': 'Show excitement and passion for the subject',
    'encouraging': 'Be supportive and motivating'
  };
  
  basePrompt += `${toneGuide[contentTone] || toneGuide.neutral}. `;
  
  // Adjust creativity level
  if (creativity > 80) {
    basePrompt += `Use a highly creative, engaging, and innovative approach. `;
  } else if (creativity > 50) {
    basePrompt += `Balance creativity with structure and clarity. `;
  } else {
    basePrompt += `Focus on clear, structured, and straightforward content. `;
  }

  // Technical depth and difficulty
  const difficultyMap: Record<string, string> = {
    'beginner': 'beginner-friendly with basic concepts',
    'intermediate': 'intermediate level with moderate complexity',
    'advanced': 'advanced level with sophisticated concepts',
    'mixed': 'varied difficulty levels progressing from basic to advanced'
  };
  
  basePrompt += `Target ${technicalDepth} level learners with ${difficultyMap[difficultyLevel] || 'appropriate'} content. `;
  
  // Content length guidance
  const lengthGuide: Record<string, string> = {
    'sentence': 'Keep each explanation to 1-2 sentences',
    'paragraph': 'Provide moderate detail in paragraph form',
    'section': 'Create full sections with comprehensive explanations',
    'comprehensive': 'Include detailed, thorough content with multiple examples'
  };
  
  if (contentType === 'text') {
    basePrompt += `${lengthGuide[textBlockLength] || lengthGuide.paragraph}. `;
  } else {
    const outputLengthGuide = {
      short: 'Keep content concise and focused.',
      medium: 'Provide moderate detail with clear explanations.',
      long: 'Include comprehensive explanations with examples.',
      comprehensive: 'Create detailed, thorough content with multiple examples and perspectives.'
    };
    basePrompt += outputLengthGuide[outputLength as keyof typeof outputLengthGuide] || outputLengthGuide.medium;
  }

  // Examples inclusion
  if (includeExamples) {
    basePrompt += ` Include relevant examples and practical applications to illustrate concepts. `;
  }

  // Visual elements
  if (addEmojiVisuals) {
    basePrompt += ` Include relevant emojis and visual elements to enhance engagement. `;
  }

  // Content-specific instructions
  switch (contentType) {
    case 'flashcards':
      const flashcardQuantity = flashcardCount || parameters.quantity || 5;
      basePrompt += `\n\nCreate ${flashcardQuantity} educational flashcards about "${parameters.subject}". 
      Each flashcard should have:
      - Front: A clear, concise question or term
      - Back: A comprehensive answer or definition
      - Difficulty: ${difficultyLevel} level
      ${includeExamples ? '- Include practical examples where relevant' : ''}
      Format as JSON array with "front" and "back" properties.`;
      break;
      
    case 'quiz':
      const quizQuantity = quizQuestionCount || parameters.quantity || 3;
      basePrompt += `\n\nCreate ${quizQuantity} quiz questions about "${parameters.subject}".
      Each question should include:
      - Question text
      - 4 multiple choice options
      - Correct answer index
      - Explanation of why the answer is correct
      - Difficulty: ${difficultyLevel} level
      ${includeExamples ? '- Include examples in explanations where helpful' : ''}
      Format as JSON array with question objects.`;
      break;
      
    case 'code':
      basePrompt += `\n\nCreate a code example about "${parameters.subject}".
      Include:
      - Well-commented code
      - Explanation of key concepts
      - Example usage
      - Best practices notes
      Format as JSON with "code", "language", "explanation", and "usage" properties.`;
      break;
      
    case 'knowledge-graph':
      basePrompt += `\n\nCreate a knowledge graph/concept map for "${parameters.subject}".
      Include:
      - Key concepts as nodes
      - Relationships between concepts
      - Hierarchical structure
      Format as JSON with "nodes" and "connections" arrays.`;
      break;
      
    default:
      basePrompt += `\n\nCreate educational content about "${parameters.subject}".
      Structure the content clearly with headings, explanations, and examples.`;
  }

  if (autoFormat) {
    basePrompt += `\n\nEnsure proper formatting with clear headings, bullet points, and structure.`;
  }

  return basePrompt;
}

// Generate content using OpenAI (fallback for other models)
async function generateWithOpenAI(prompt: string, model: string, settings: any): Promise<any> {
  const modelName = AI_MODELS[model as keyof typeof AI_MODELS]?.name || 'gpt-3.5-turbo';
  
  try {
    const response = await openai.chat.completions.create({
      model: modelName,
      messages: [{ role: 'user', content: prompt }],
      temperature: settings.creativity / 100,
      max_tokens: getMaxTokens(settings.outputLength),
    });

    return {
      content: response.choices[0]?.message?.content || '',
      tokensUsed: response.usage?.total_tokens || 0
    };
  } catch (error) {
    console.error('OpenAI generation failed:', error);
    throw new Error('Failed to generate content with OpenAI');
  }
}

function getMaxTokens(outputLength: string): number {
  switch (outputLength) {
    case 'short': return 500;
    case 'medium': return 1000;
    case 'long': return 2000;
    case 'comprehensive': return 3000;
    default: return 1000;
  }
}

// Process and format generated content
function processGeneratedContent(rawContent: string, contentType: string): any {
  try {
    // Try to parse as JSON first
    const jsonContent = JSON.parse(rawContent);
    return jsonContent;
  } catch (error) {
    // If not JSON, process as text and convert markdown to HTML
    const htmlContent = convertMarkdownToHTML(rawContent);
    
    switch (contentType) {
      case 'flashcards':
        return { cards: [{ front: 'Generated content', back: htmlContent }] };
      case 'quiz':
        return { questions: [{ question: htmlContent, options: [], correct: 0, explanation: '' }] };
      case 'code':
        return { code: rawContent, language: 'javascript', explanation: 'Generated code example' };
      case 'text':
      case 'lesson':
      default:
        return { html: htmlContent };
    }
  }
}

// Simple markdown to HTML converter
function convertMarkdownToHTML(markdown: string): string {
  let html = markdown;
  
  // Headers
  html = html.replace(/^### (.*$)/gim, '<h3>$1</h3>');
  html = html.replace(/^## (.*$)/gim, '<h2>$1</h2>');
  html = html.replace(/^# (.*$)/gim, '<h1>$1</h1>');
  
  // Bold
  html = html.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
  
  // Italic
  html = html.replace(/\*(.*?)\*/g, '<em>$1</em>');
  
  // Code blocks
  html = html.replace(/```([\s\S]*?)```/g, '<pre><code>$1</code></pre>');
  
  // Inline code
  html = html.replace(/`([^`]*)`/g, '<code>$1</code>');
  
  // Lists
  html = html.replace(/^\* (.*$)/gim, '<li>$1</li>');
  html = html.replace(/(<li>.*<\/li>)/gi, '<ul>$1</ul>');
  
  // Line breaks and paragraphs
  html = html.replace(/\n\n/g, '</p><p>');
  html = html.replace(/\n/g, '<br>');
  
  // Wrap in paragraphs if not already wrapped
  if (!html.startsWith('<')) {
    html = '<p>' + html + '</p>';
  }
  
  // Clean up empty paragraphs
  html = html.replace(/<p><\/p>/g, '');
  
  return html;
}

// Generate AI suggestions based on content context
export async function generateAISuggestions(req: Request, res: Response) {
  try {
    const { title, blocks, model } = req.body;
    
    const contextPrompt = `Based on this lesson context:
    Title: ${title}
    Existing blocks: ${blocks?.length || 0}
    
    Provide 3 specific, actionable suggestions to improve this lesson. Focus on:
    1. Content gaps that could be filled
    2. Interactive elements that could be added  
    3. Ways to enhance student engagement
    
    Format as a JSON array of suggestion strings.`;

    const response = await generateWithOpenAI(contextPrompt, model, { creativity: 70, outputLength: 'medium' });
    
    try {
      const suggestions = JSON.parse(response.content);
      res.json({ suggestions: Array.isArray(suggestions) ? suggestions : [response.content] });
    } catch (parseError) {
      // Fallback: split by lines and clean up
      const suggestions = response.content
        .split('\n')
        .filter((line: string) => line.trim().length > 10)
        .slice(0, 3);
      res.json({ suggestions });
    }
  } catch (error) {
    console.error('AI suggestions generation failed:', error);
    res.status(500).json({ 
      error: 'Failed to generate AI suggestions',
      suggestions: []
    });
  }
}

// Advanced AI content generation endpoint
export async function handleAdvancedGeneration(req: Request, res: Response) {
  const startTime = Date.now();
  
  try {
    const request: AdvancedAIRequest = req.body;
    
    if (!request.command || !request.model) {
      return res.status(400).json({ 
        error: 'Missing required parameters: command and model are required' 
      });
    }

    // Parse the AI command
    const { contentType, parameters, subject } = parseAICommand(request.command);
    
    // Debug logging
    console.log('AI Command:', request.command);
    console.log('Parsed subject:', subject);
    console.log('Content type:', contentType);
    console.log('Parameters:', parameters);
    
    // Ensure subject is not undefined
    if (!subject || subject === 'undefined') {
      parameters.subject = request.command.trim();
    }
    
    // Get model configuration
    const modelConfig = AI_MODELS[request.model as keyof typeof AI_MODELS];
    if (!modelConfig) {
      return res.status(400).json({ error: 'Unsupported AI model' });
    }
    
    // Build system prompt
    const systemPrompt = buildSystemPrompt(request, contentType, parameters);
    
    // Generate content using appropriate model
    let generationResult;

    // For now, use OpenAI as the primary provider
    // In a real implementation, you'd route to different providers
    generationResult = await generateWithOpenAI(systemPrompt, request.model, request.settings);
    
    // Process the generated content
    const processedContent = processGeneratedContent(generationResult.content, contentType);
    
    // Generate confidence score based on content quality
    const confidence = calculateConfidence(generationResult.content, contentType);
    
    // Generate follow-up suggestions
    const suggestions = await generateFollowUpSuggestions(subject, contentType, request.settings);
    
    const response: AIResponse = {
      content: processedContent,
      blockType: contentType,
      confidence,
      suggestions,
      metadata: {
        model: request.model,
        processingTime: Date.now() - startTime,
        tokensUsed: generationResult.tokensUsed
      }
    };

    res.json(response);
  } catch (error) {
    console.error('Advanced AI generation failed:', error);
    res.status(500).json({ 
      error: 'Failed to generate content',
      message: error instanceof Error ? error.message : 'Unknown error'
    });
  }
}

function calculateConfidence(content: string, contentType: string): number {
  let confidence = 0.7; // Base confidence
  
  // Adjust based on content length
  if (content.length > 100) confidence += 0.1;
  if (content.length > 500) confidence += 0.1;
  
  // Adjust based on content type
  switch (contentType) {
    case 'flashcards':
    case 'quiz':
      // Check if content appears to be structured
      if (content.includes('{') && content.includes('}')) confidence += 0.1;
      break;
    case 'code':
      // Check for code-like patterns
      if (content.includes('function') || content.includes('=') || content.includes(';')) {
        confidence += 0.15;
      }
      break;
  }
  
  return Math.min(confidence, 0.95); // Cap at 95%
}

async function generateFollowUpSuggestions(subject: string, contentType: string, settings: any): Promise<string[]> {
  const suggestionPrompts = {
    flashcards: `What are 2 ways to make flashcards about ${subject} more interactive?`,
    quiz: `What are 2 additional question types that could test understanding of ${subject}?`,
    code: `What are 2 practical exercises students could do with this ${subject} code?`,
    text: `What are 2 ways to make this ${subject} content more engaging?`
  };
  
  const prompt = suggestionPrompts[contentType as keyof typeof suggestionPrompts] || 
                 suggestionPrompts.text.replace('${subject}', subject);
  
  try {
    const response = await generateWithOpenAI(prompt, 'gpt-3.5-turbo', { creativity: 60, outputLength: 'short' });
    return response.content
      .split('\n')
      .filter((line: string) => line.trim().length > 5)
      .slice(0, 2);
  } catch (error) {
    return [
      `Consider adding visual elements to enhance ${subject} understanding`,
      `Think about real-world applications of ${subject} concepts`
    ];
  }
}

// Content analysis and optimization
export async function analyzeContentQuality(req: Request, res: Response) {
  try {
    const { content, contentType } = req.body;
    
    const analysisPrompt = `Analyze this educational content and provide scores (0-100) for:
    1. Clarity - How clear and understandable is the content?
    2. Engagement - How engaging and interesting is it?
    3. Educational Value - How effective is it for learning?
    4. Structure - How well organized is the content?
    
    Content: ${JSON.stringify(content)}
    Type: ${contentType}
    
    Respond with JSON: {"clarity": score, "engagement": score, "educational_value": score, "structure": score, "suggestions": ["suggestion1", "suggestion2"]}`;

    const response = await generateWithOpenAI(analysisPrompt, 'gpt-4-turbo', { creativity: 30, outputLength: 'medium' });
    
    try {
      const analysis = JSON.parse(response.content);
      res.json(analysis);
    } catch (parseError) {
      res.json({
        clarity: 75,
        engagement: 70,
        educational_value: 80,
        structure: 75,
        suggestions: ["Consider adding more examples", "Break down complex concepts further"]
      });
    }
  } catch (error) {
    console.error('Content analysis failed:', error);
    res.status(500).json({ error: 'Failed to analyze content' });
  }
}