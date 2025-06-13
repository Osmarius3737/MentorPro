import { Request, Response } from 'express';
import OpenAI from 'openai';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

interface NoteGenerationRequest {
  operation: 'summarize_lesson' | 'generate_from_text' | 'create_flashcards' | 'extract_questions' | 'rewrite_style';
  sourceContent: string;
  context?: {
    lessonTitle?: string;
    courseTitle?: string;
    theme?: string;
  };
  options: {
    length?: 'short' | 'medium' | 'long';
    format?: 'bullet_points' | 'paragraphs' | 'outline';
    language?: string;
    includeExamples?: boolean;
  };
}

class AINotesAssistant {
  async generateNoteContent(request: NoteGenerationRequest): Promise<any> {
    const { operation, sourceContent, context, options } = request;

    const systemPrompt = this.buildSystemPrompt(operation, context, options);
    const userPrompt = this.buildUserPrompt(operation, sourceContent, options);

    try {
      const completion = await openai.chat.completions.create({
        model: "gpt-4",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt }
        ],
        temperature: 0.7,
        max_tokens: 2000,
      });

      const generatedContent = completion.choices[0]?.message?.content;
      if (!generatedContent) {
        throw new Error('No content generated');
      }

      return this.formatResponse(operation, generatedContent, context);
    } catch (error) {
      console.error('Error generating note content:', error);
      throw new Error('Failed to generate note content');
    }
  }

  private buildSystemPrompt(operation: string, context?: any, options?: any): string {
    const basePrompt = `You are an AI assistant specialized in creating educational notes and study materials. You help students organize and understand learning content effectively.`;

    const operationPrompts = {
      summarize_lesson: `Your task is to create comprehensive lesson summaries that capture key concepts, important details, and learning objectives. Format the summary in a clear, structured way that's easy to review and study from.`,
      
      generate_from_text: `Your task is to transform raw text content into well-organized, structured notes. Break down complex information into digestible sections with clear headings and bullet points.`,
      
      create_flashcards: `Your task is to create effective flashcard content from the provided material. Generate question-answer pairs that test key concepts, definitions, and important facts. Focus on active recall and spaced repetition principles.`,
      
      extract_questions: `Your task is to generate study questions from the provided content. Create questions of varying difficulty levels that test comprehension, analysis, and application of the material.`,
      
      rewrite_style: `Your task is to rewrite the provided content in a different style or format while maintaining the core information and educational value.`
    };

    let prompt = `${basePrompt}\n\n${operationPrompts[operation] || operationPrompts.generate_from_text}`;

    // Add theme-specific styling if provided
    if (context?.theme && context.theme !== 'standard') {
      const themePrompts = {
        'pixel-rpg': 'Style the content with RPG/gaming terminology and metaphors. Use adventure and quest-like language to make learning engaging.',
        'galaxy': 'Style the content with space exploration themes. Use cosmic and stellar metaphors to make concepts memorable.',
        'dna': 'Style the content with scientific and molecular biology themes. Use laboratory and research terminology where appropriate.'
      };
      
      if (themePrompts[context.theme]) {
        prompt += `\n\nSTYLE REQUIREMENT: ${themePrompts[context.theme]}`;
      }
    }

    // Add formatting requirements
    if (options?.format) {
      const formatPrompts = {
        bullet_points: 'Format the response using clear bullet points and hierarchical structure.',
        paragraphs: 'Format the response in well-structured paragraphs with clear topic sentences.',
        outline: 'Format the response as a detailed outline with numbered sections and subsections.'
      };
      
      if (formatPrompts[options.format]) {
        prompt += `\n\nFORMAT REQUIREMENT: ${formatPrompts[options.format]}`;
      }
    }

    return prompt;
  }

  private buildUserPrompt(operation: string, sourceContent: string, options?: any): string {
    let prompt = '';

    switch (operation) {
      case 'summarize_lesson':
        prompt = `Please create a comprehensive summary of this lesson content:\n\n${sourceContent}`;
        break;
      
      case 'generate_from_text':
        prompt = `Please create well-organized notes from this content:\n\n${sourceContent}`;
        break;
      
      case 'create_flashcards':
        prompt = `Please create flashcard content (question-answer pairs) from this material:\n\n${sourceContent}\n\nGenerate 5-10 flashcards focusing on the most important concepts.`;
        break;
      
      case 'extract_questions':
        prompt = `Please generate study questions from this content:\n\n${sourceContent}\n\nCreate questions that test understanding at different levels (recall, comprehension, application).`;
        break;
      
      case 'rewrite_style':
        prompt = `Please rewrite this content in a more engaging and memorable style:\n\n${sourceContent}`;
        break;
      
      default:
        prompt = `Please process this content and create helpful study notes:\n\n${sourceContent}`;
    }

    // Add length requirement
    if (options?.length) {
      const lengthPrompts = {
        short: 'Keep the response concise and focused on key points only.',
        medium: 'Provide a balanced level of detail with good coverage of important concepts.',
        long: 'Provide comprehensive coverage with detailed explanations and examples.'
      };
      
      if (lengthPrompts[options.length]) {
        prompt += `\n\nLENGTH REQUIREMENT: ${lengthPrompts[options.length]}`;
      }
    }

    // Add example requirement
    if (options?.includeExamples) {
      prompt += '\n\nPlease include relevant examples to illustrate key concepts.';
    }

    return prompt;
  }

  private formatResponse(operation: string, content: string, context?: any): any {
    // Create structured response based on operation type
    switch (operation) {
      case 'create_flashcards':
        return {
          type: 'flashcard-pack',
          title: `Flashcards: ${context?.lessonTitle || 'Study Material'}`,
          content: this.parseFlashcards(content),
          blocks: [
            {
              type: 'flashcard-pack',
              content: {
                title: `Flashcards: ${context?.lessonTitle || 'Study Material'}`,
                cards: this.parseFlashcards(content)
              }
            }
          ]
        };
      
      case 'extract_questions':
        return {
          type: 'interactive-quiz',
          title: `Study Questions: ${context?.lessonTitle || 'Material'}`,
          content: this.parseQuestions(content),
          blocks: [
            {
              type: 'interactive-quiz',
              content: {
                title: `Study Questions: ${context?.lessonTitle || 'Material'}`,
                questions: this.parseQuestions(content)
              }
            }
          ]
        };
      
      default:
        return {
          type: 'rich-text',
          title: context?.lessonTitle || 'Generated Notes',
          content: {
            blocks: [
              {
                type: 'paragraph',
                content: content
              }
            ]
          }
        };
    }
  }

  private parseFlashcards(content: string): any[] {
    const cards = [];
    const lines = content.split('\n');
    let currentQuestion = '';
    let currentAnswer = '';
    let isAnswer = false;

    for (const line of lines) {
      const trimmed = line.trim();
      
      if (trimmed.toLowerCase().startsWith('q:') || trimmed.toLowerCase().startsWith('question:')) {
        if (currentQuestion && currentAnswer) {
          cards.push({
            id: `card-${cards.length + 1}`,
            question: currentQuestion.trim(),
            answer: currentAnswer.trim()
          });
        }
        currentQuestion = trimmed.substring(trimmed.indexOf(':') + 1).trim();
        currentAnswer = '';
        isAnswer = false;
      } else if (trimmed.toLowerCase().startsWith('a:') || trimmed.toLowerCase().startsWith('answer:')) {
        currentAnswer = trimmed.substring(trimmed.indexOf(':') + 1).trim();
        isAnswer = true;
      } else if (trimmed && isAnswer) {
        currentAnswer += ' ' + trimmed;
      } else if (trimmed && !isAnswer && currentQuestion) {
        currentQuestion += ' ' + trimmed;
      }
    }

    // Add the last card
    if (currentQuestion && currentAnswer) {
      cards.push({
        id: `card-${cards.length + 1}`,
        question: currentQuestion.trim(),
        answer: currentAnswer.trim()
      });
    }

    return cards.length > 0 ? cards : [
      {
        id: 'card-1',
        question: 'Sample Question',
        answer: content.slice(0, 200) + '...'
      }
    ];
  }

  private parseQuestions(content: string): any[] {
    const questions = [];
    const lines = content.split('\n');
    
    for (const line of lines) {
      const trimmed = line.trim();
      
      if (trimmed && (
        trimmed.includes('?') || 
        trimmed.toLowerCase().startsWith('q:') ||
        /^\d+\./.test(trimmed)
      )) {
        questions.push({
          id: `question-${questions.length + 1}`,
          question: trimmed.replace(/^(q:|question:|^\d+\.)/i, '').trim(),
          type: 'open-ended',
          explanation: 'Generated study question for review'
        });
      }
    }

    return questions.length > 0 ? questions : [
      {
        id: 'question-1',
        question: 'What are the key concepts from this material?',
        type: 'open-ended',
        explanation: 'Review the main topics covered'
      }
    ];
  }
}

const aiNotesAssistant = new AINotesAssistant();

// API endpoint for generating note content
export async function generateNoteContent(req: Request, res: Response) {
  try {
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({ message: 'Not authenticated' });
    }

    const request: NoteGenerationRequest = req.body;
    
    if (!request.sourceContent) {
      return res.status(400).json({ message: 'Source content is required' });
    }

    const result = await aiNotesAssistant.generateNoteContent(request);
    
    res.json({
      success: true,
      content: result,
      metadata: {
        operation: request.operation,
        processingTime: Date.now(),
        theme: request.context?.theme || 'standard'
      }
    });
  } catch (error) {
    console.error('Error in generateNoteContent:', error);
    res.status(500).json({ 
      success: false,
      message: 'Failed to generate note content' 
    });
  }
}

// API endpoint for lesson-to-note conversion
export async function convertLessonToNote(req: Request, res: Response) {
  try {
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({ message: 'Not authenticated' });
    }

    const { lessonId, operation = 'summarize_lesson', options = {} } = req.body;
    
    if (!lessonId) {
      return res.status(400).json({ message: 'Lesson ID is required' });
    }

    // Fetch lesson content
    const { db } = await import('./db-new');
    const { lessons, courses } = await import('../shared/schema');
    const { eq } = await import('drizzle-orm');

    const lessonResult = await db
      .select({
        lesson: lessons,
        course: courses
      })
      .from(lessons)
      .leftJoin(courses, eq(lessons.courseId, courses.id))
      .where(eq(lessons.id, lessonId))
      .limit(1);

    if (lessonResult.length === 0) {
      return res.status(404).json({ message: 'Lesson not found' });
    }

    const { lesson, course } = lessonResult[0];
    
    // Extract text content from lesson
    let sourceContent = lesson.title + '\n\n';
    if (lesson.content && typeof lesson.content === 'object') {
      if (lesson.content.sections) {
        lesson.content.sections.forEach((section: any) => {
          sourceContent += section.title + '\n';
          if (section.blocks) {
            section.blocks.forEach((block: any) => {
              if (block.type === 'text' && block.content) {
                sourceContent += block.content + '\n';
              }
            });
          }
        });
      } else if (lesson.content.blocks) {
        lesson.content.blocks.forEach((block: any) => {
          if (block.type === 'text' && block.content) {
            sourceContent += block.content + '\n';
          }
        });
      }
    }

    const request: NoteGenerationRequest = {
      operation: operation as any,
      sourceContent,
      context: {
        lessonTitle: lesson.title,
        courseTitle: course?.title,
        theme: options.theme || 'standard'
      },
      options: {
        length: options.length || 'medium',
        format: options.format || 'bullet_points',
        language: options.language || 'english',
        includeExamples: options.includeExamples || false
      }
    };

    const result = await aiNotesAssistant.generateNoteContent(request);
    
    res.json({
      success: true,
      content: result,
      sourceLesson: {
        id: lesson.id,
        title: lesson.title,
        courseTitle: course?.title
      },
      metadata: {
        operation,
        processingTime: Date.now(),
        theme: request.context?.theme || 'standard'
      }
    });
  } catch (error) {
    console.error('Error in convertLessonToNote:', error);
    res.status(500).json({ 
      success: false,
      message: 'Failed to convert lesson to note' 
    });
  }
}