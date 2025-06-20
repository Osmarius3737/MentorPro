import { Request, Response } from 'express';
import OpenAI from 'openai';
import { CreditSystem } from './credit-system';

// the newest OpenAI model is "gpt-4o" which was released May 13, 2024. do not change this unless explicitly requested by the user
const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

export interface AIGenerationRequest {
  operation: string;
  inputMode: 'prompt' | 'file' | 'context';
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  tone: 'formal' | 'conversational' | 'humorous' | 'academic';
  contentLanguage: string;
  targetBlockType: 'text' | 'quiz' | 'flashcard' | 'image' | 'code';
  length: 'short' | 'medium' | 'long';
  quality: 'basic' | 'high' | 'premium'; // Maps to gpt-3.5-turbo, gpt-4-turbo, gpt-4
  textOrContext?: string;
  fileId?: string;
  customPrompt?: string;
  settings: {
    includeDefinitions?: boolean;
    citationsMode?: boolean;
    creativeTwist?: boolean;
    targetSection?: string;
  };
}

export interface AIGenerationResponse {
  success: boolean;
  content?: any;
  blockType: string;
  metadata?: {
    operation: string;
    processingTime: number;
    tokensUsed?: number;
    language: string;
    creditsRequired?: number;
    creditsAvailable?: number;
    aiModel?: string;
    quality?: string;
  };
  error?: string;
}

class AIGenerator {
  private operationHandlers: Map<string, (req: AIGenerationRequest, aiModel: string) => Promise<any>>;

  constructor() {
    this.operationHandlers = new Map([
      ['custom_generate', this.handleCustomGenerate.bind(this)],
      ['summarize', this.handleSummarize.bind(this)],
      ['explain_simple', this.handleExplainSimple.bind(this)],
      ['turn_into_quiz', this.handleTurnIntoQuiz.bind(this)],
      ['generate_flashcards', this.handleGenerateFlashcards.bind(this)],
      ['translate', this.handleTranslate.bind(this)],
      ['rewrite', this.handleRewrite.bind(this)],
      ['extend', this.handleExtend.bind(this)]
    ]);
  }

  async generate(request: AIGenerationRequest, userId?: string): Promise<AIGenerationResponse> {
    const startTime = Date.now();
    
    try {
      // Map quality to AI model
      const aiModel = this.getAIModel(request.quality);
      
      // Map operation to credit operation type
      const operationType = this.getOperationType(request.operation, request.targetBlockType);
      
      // Check if user has sufficient credits (if userId provided)
      if (userId) {
        const creditCheck = await CreditSystem.hasEnoughCredits(userId, operationType, aiModel);
        if (!creditCheck.hasEnough) {
          return {
            success: false,
            blockType: request.targetBlockType,
            error: `Insufficient credits. Required: ${creditCheck.required}, Available: ${creditCheck.available}`,
            metadata: {
              operation: request.operation,
              processingTime: 0,
              language: request.contentLanguage,
              creditsRequired: creditCheck.required,
              creditsAvailable: creditCheck.available
            }
          };
        }
      }

      const handler = this.operationHandlers.get(request.operation);
      if (!handler) {
        throw new Error(`Unknown operation: ${request.operation}`);
      }

      // Generate content with selected AI model
      const content = await handler(request, aiModel);
      const processingTime = Date.now() - startTime;

      // Determine correct block type based on operation and content
      let blockType = request.targetBlockType;
      if (request.operation === 'generate_flashcards' || content.flashcards) {
        blockType = 'flashcard';
      } else if (request.operation === 'turn_into_quiz' || content.questions) {
        blockType = 'quiz';
      }

      // Deduct credits after successful generation (if userId provided)
      if (userId) {
        const tokensUsed = content.tokensUsed || this.estimateTokens(request, content);
        await CreditSystem.deductCredits(
          userId,
          operationType,
          aiModel,
          tokensUsed,
          content,
          `Generated ${operationType} using ${request.quality} quality (${aiModel})`
        );
      }

      return {
        success: true,
        content,
        blockType,
        metadata: {
          operation: request.operation,
          processingTime,
          language: request.contentLanguage,
          tokensUsed: content.tokensUsed,
          aiModel,
          quality: request.quality
        }
      };
    } catch (error) {
      return {
        success: false,
        blockType: request.targetBlockType,
        error: error instanceof Error ? error.message : 'Generation failed'
      };
    }
  }

  private getAIModel(quality: string): 'gpt-3.5-turbo' | 'gpt-4-turbo' | 'gpt-4' {
    switch (quality) {
      case 'basic': return 'gpt-3.5-turbo';
      case 'high': return 'gpt-4-turbo';
      case 'premium': return 'gpt-4';
      default: return 'gpt-3.5-turbo';
    }
  }

  private getOperationType(operation: string, targetBlockType: string): 'flashcard' | 'quiz' | 'text' | 'lesson' {
    if (operation === 'generate_flashcards' || targetBlockType === 'flashcard') {
      return 'flashcard';
    } else if (operation === 'turn_into_quiz' || targetBlockType === 'quiz') {
      return 'quiz';
    } else if (targetBlockType === 'text' || operation.includes('text')) {
      return 'text';
    } else {
      return 'text'; // Default to text for other operations
    }
  }

  private estimateTokens(request: AIGenerationRequest, content: any): number {
    // Rough token estimation based on content length
    const contentStr = JSON.stringify(content);
    return Math.ceil(contentStr.length / 4); // ~4 characters per token
  }

  private buildSystemPrompt(request: AIGenerationRequest): string {
    let prompt = `You are an expert educational content creator. `;
    
    // Add difficulty context
    switch (request.difficulty) {
      case 'beginner':
        prompt += `Create content for beginners with simple explanations and basic concepts. `;
        break;
      case 'intermediate':
        prompt += `Create content for learners with some background knowledge. `;
        break;
      case 'advanced':
        prompt += `Create sophisticated content for advanced learners. `;
        break;
    }

    // Add tone context
    switch (request.tone) {
      case 'formal':
        prompt += `Use formal, academic language. `;
        break;
      case 'conversational':
        prompt += `Use friendly, conversational language that's easy to understand. `;
        break;
      case 'humorous':
        prompt += `Add appropriate humor and engaging examples. `;
        break;
      case 'academic':
        prompt += `Use precise, scholarly language with proper terminology. `;
        break;
    }

    // Add length context
    switch (request.length) {
      case 'short':
        prompt += `Keep content concise and focused. `;
        break;
      case 'medium':
        prompt += `Provide moderate detail with examples. `;
        break;
      case 'long':
        prompt += `Create comprehensive, detailed content. `;
        break;
    }

    // Add language context
    if (request.contentLanguage !== 'en') {
      prompt += `Generate content in ${this.getLanguageName(request.contentLanguage)}. `;
    }

    // Add enrichment options
    if (request.settings.includeDefinitions) {
      prompt += `Include clear definitions for key terms. `;
    }
    if (request.settings.citationsMode) {
      prompt += `Add reference-style citations where appropriate. `;
    }
    if (request.settings.creativeTwist) {
      prompt += `Use creative metaphors and storytelling elements. `;
    }

    return prompt;
  }

  private async handleCustomGenerate(request: AIGenerationRequest, aiModel: string): Promise<any> {
    const systemPrompt = this.buildSystemPrompt(request) + 
      `Generate educational content based on the user's prompt. Format the response appropriately for the target block type: ${request.targetBlockType}.`;

    const completion = await openai.chat.completions.create({
      model: aiModel,
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: request.customPrompt || request.textOrContext || '' }
      ],
      response_format: request.targetBlockType === 'quiz' || request.targetBlockType === 'flashcard' 
        ? { type: "json_object" } : undefined
    });

    const content = completion.choices[0].message.content;
    
    if (request.targetBlockType === 'quiz' || request.targetBlockType === 'flashcard') {
      const parsed = JSON.parse(content || '{}');
      return { ...parsed, tokensUsed: completion.usage?.total_tokens || 0 };
    }
    
    return { 
      text: content, 
      html: this.formatAsHTML(content),
      tokensUsed: completion.usage?.total_tokens || 0
    };
  }

  private async handleSummarize(request: AIGenerationRequest): Promise<any> {
    const systemPrompt = this.buildSystemPrompt(request) + 
      `Summarize the provided content, maintaining key concepts while making it more digestible for learners.`;

    const completion = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: `Summarize this content: ${request.textOrContext}` }
      ]
    });

    const content = completion.choices[0].message.content;
    return { text: content, html: this.formatAsHTML(content) };
  }

  private async handleExplainSimple(request: AIGenerationRequest): Promise<any> {
    const systemPrompt = `You are an expert at explaining complex topics in simple terms. ` +
      `Rewrite the content as if explaining to a 5-year-old or complete beginner. ` +
      `Use simple analogies, everyday examples, and avoid jargon. ` +
      this.buildSystemPrompt(request);

    const completion = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: `Explain this simply: ${request.textOrContext}` }
      ]
    });

    const content = completion.choices[0].message.content;
    return { text: content, html: this.formatAsHTML(content) };
  }

  private async handleTurnIntoQuiz(request: AIGenerationRequest): Promise<any> {
    const systemPrompt = this.buildSystemPrompt(request) + 
      `Generate a quiz from the provided content. Create multiple choice questions, true/false questions, or fill-in-the-blank as appropriate. ` +
      `Return a JSON object with a "questions" array. Each question should have: question, type, options (for MCQ), correctAnswer, explanation.`;

    const completion = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: `Create a quiz from this content: ${request.textOrContext}` }
      ],
      response_format: { type: "json_object" }
    });

    return JSON.parse(completion.choices[0].message.content || '{}');
  }

  private async handleGenerateFlashcards(request: AIGenerationRequest): Promise<any> {
    const systemPrompt = this.buildSystemPrompt(request) + 
      `Generate flashcards from the provided content. Extract key terms, concepts, or Q&A pairs. ` +
      `Return a JSON object with a "flashcards" array. Each flashcard should have: front, back, difficulty, category.`;

    const completion = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: `Create flashcards from this content: ${request.textOrContext}` }
      ],
      response_format: { type: "json_object" }
    });

    return JSON.parse(completion.choices[0].message.content || '{}');
  }

  private async handleTranslate(request: AIGenerationRequest): Promise<any> {
    const targetLanguage = this.getLanguageName(request.contentLanguage);
    const systemPrompt = `You are a professional translator. Translate the educational content to ${targetLanguage} ` +
      `while maintaining the educational value and appropriate terminology for the target audience.`;

    const completion = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: `Translate this content to ${targetLanguage}: ${request.textOrContext}` }
      ]
    });

    const content = completion.choices[0].message.content;
    return { text: content, html: this.formatAsHTML(content) };
  }

  private async handleRewrite(request: AIGenerationRequest): Promise<any> {
    const systemPrompt = this.buildSystemPrompt(request) + 
      `Rewrite the provided content to improve clarity, engagement, and educational value while maintaining the core information.`;

    const completion = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: `Rewrite this content: ${request.textOrContext}` }
      ]
    });

    const content = completion.choices[0].message.content;
    return { text: content, html: this.formatAsHTML(content) };
  }

  private async handleExtend(request: AIGenerationRequest): Promise<any> {
    const systemPrompt = this.buildSystemPrompt(request) + 
      `Continue or extend the provided content naturally. Add the next logical section, paragraph, or concepts ` +
      `that would follow from the existing content.`;

    const completion = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: `Extend this content with the next logical section: ${request.textOrContext}` }
      ]
    });

    const content = completion.choices[0].message.content;
    return { text: content, html: this.formatAsHTML(content) };
  }

  private formatAsHTML(text: string | null): string {
    if (!text) return '';
    
    return text
      .split('\n\n')
      .map(paragraph => paragraph.trim())
      .filter(paragraph => paragraph.length > 0)
      .map(paragraph => {
        if (paragraph.startsWith('# ')) {
          return `<h1>${paragraph.slice(2)}</h1>`;
        } else if (paragraph.startsWith('## ')) {
          return `<h2>${paragraph.slice(3)}</h2>`;
        } else if (paragraph.startsWith('### ')) {
          return `<h3>${paragraph.slice(4)}</h3>`;
        } else if (paragraph.startsWith('* ') || paragraph.startsWith('- ')) {
          const items = paragraph.split('\n').map(line => line.slice(2).trim()).filter(line => line);
          return `<ul>${items.map(item => `<li>${item}</li>`).join('')}</ul>`;
        } else {
          return `<p>${paragraph}</p>`;
        }
      })
      .join('');
  }

  private getLanguageName(code: string): string {
    const languages: Record<string, string> = {
      'en': 'English',
      'es': 'Spanish',
      'fr': 'French',
      'de': 'German',
      'it': 'Italian',
      'pt': 'Portuguese',
      'pl': 'Polish',
      'ru': 'Russian',
      'zh': 'Chinese',
      'ja': 'Japanese',
      'ko': 'Korean',
      'ar': 'Arabic',
      'hi': 'Hindi'
    };
    return languages[code] || 'English';
  }
}

const aiGenerator = new AIGenerator();

export async function handleAdvancedGeneration(req: Request, res: Response) {
  try {
    console.log('Advanced AI generation request received:', JSON.stringify(req.body, null, 2));
    const request: AIGenerationRequest = req.body;
    
    // Validate required fields
    if (!request.operation) {
      console.log('Validation failed: Missing operation');
      return res.status(400).json({ 
        success: false, 
        error: 'Operation is required' 
      });
    }

    if (request.inputMode === 'prompt' && !request.customPrompt && !request.textOrContext) {
      console.log('Validation failed: Missing prompt for prompt mode');
      return res.status(400).json({ 
        success: false, 
        error: 'Prompt or context is required for prompt mode' 
      });
    }

    console.log('Calling AI generator with validated request...');
    const result = await aiGenerator.generate(request);
    console.log('AI generation result:', JSON.stringify(result, null, 2));
    res.json(result);
  } catch (error) {
    console.error('Advanced generation error:', error);
    res.status(500).json({ 
      success: false, 
      error: error instanceof Error ? error.message : 'Failed to generate content'
    });
  }
}

export { aiGenerator };