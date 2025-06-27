import { Express, Request, Response, Router } from "express";
import OpenAI from "openai";
import multer from "multer";
import { z } from "zod";
import { createInsertSchema } from "drizzle-zod";
import * as schema from "../shared/schema";
import { simpleDbStorage } from "./db-storage-simple";
import { generateAISuggestions, handleAdvancedGeneration as handleAdvancedAI, analyzeContentQuality } from "./ai-advanced";
import { CreditSystem, getUserCredits, getCostEstimates } from "./credit-system-complete";
import Stripe from "stripe";
import { requireAuth } from "./auth";

if (!process.env.STRIPE_SECRET_KEY) {
  throw new Error('Missing required Stripe secret: STRIPE_SECRET_KEY');
}
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY, {
  apiVersion: "2024-06-20",
});

const upload = multer({ dest: 'uploads/' });

export async function registerSimpleRoutes(app: Express) {
  const apiRouter = Router();
  const storage = simpleDbStorage;

  // Basic CRUD endpoints
  apiRouter.get("/courses", async (req: Request, res: Response) => {
    try {
      const courses = await storage.getAllCourses();
      res.json(courses);
    } catch (error) {
      console.error('Get courses error:', error);
      res.status(500).json({ success: false, error: 'Failed to get courses' });
    }
  });

  apiRouter.get("/courses/:id", async (req: Request, res: Response) => {
    try {
      const courseId = parseInt(req.params.id);
      if (isNaN(courseId)) {
        return res.status(400).json({ success: false, error: 'Invalid course ID' });
      }
      const course = await storage.getCourseById(courseId);
      if (!course) {
        return res.status(404).json({ success: false, error: 'Course not found' });
      }
      res.json(course);
    } catch (error) {
      console.error('Get course error:', error);
      res.status(500).json({ success: false, error: 'Failed to get course' });
    }
  });

  apiRouter.post("/courses", async (req: Request, res: Response) => {
    try {
      const courseData = req.body;
      courseData.authorId = req.user?.id || 'anonymous';
      const course = await storage.createCourse(courseData);
      res.json({ success: true, course });
    } catch (error) {
      console.error('Create course error:', error);
      res.status(500).json({ success: false, error: 'Failed to create course' });
    }
  });

  // Update course
  apiRouter.put("/courses/:id", async (req: Request, res: Response) => {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) {
        return res.status(400).json({ success: false, error: 'Invalid course ID' });
      }
      const updatedCourse = await storage.updateCourse(id, req.body);
      if (!updatedCourse) {
        return res.status(404).json({ success: false, error: 'Course not found' });
      }
      res.json({ success: true, course: updatedCourse });
    } catch (error) {
      console.error('Update course error:', error);
      res.status(500).json({ success: false, error: 'Failed to update course' });
    }
  });

  // Delete course
  apiRouter.delete("/courses/:id", async (req: Request, res: Response) => {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) {
        return res.status(400).json({ success: false, error: 'Invalid course ID' });
      }
      const success = await storage.deleteCourse(id);
      if (!success) {
        return res.status(404).json({ success: false, error: 'Course not found' });
      }
      res.json({ success: true, message: 'Course deleted successfully' });
    } catch (error) {
      console.error('Delete course error:', error);
      res.status(500).json({ success: false, error: 'Failed to delete course' });
    }
  });

  apiRouter.get("/courses/:courseId/lessons", async (req: Request, res: Response) => {
    try {
      const courseId = parseInt(req.params.courseId);
      const lessons = await storage.getLessonsByCourse(courseId);
      res.json(lessons);
    } catch (error) {
      console.error('Get lessons error:', error);
      res.status(500).json({ success: false, error: 'Failed to get lessons' });
    }
  });

  // Get single lesson by ID
  apiRouter.get("/lessons/:id", async (req: Request, res: Response) => {
    try {
      const id = parseInt(req.params.id);
      const lesson = await storage.getLessonById(id);
      if (!lesson) {
        return res.status(404).json({ message: "Lesson not found" });
      }
      res.json(lesson);
    } catch (error) {
      console.error('Error fetching lesson:', error);
      res.status(500).json({ message: "Error fetching lesson" });
    }
  });

  apiRouter.post("/lessons", async (req: Request, res: Response) => {
    try {
      const lessonData = req.body;
      const lesson = await storage.createLesson(lessonData);
      res.json({ success: true, lesson });
    } catch (error) {
      console.error('Create lesson error:', error);
      res.status(500).json({ success: false, error: 'Failed to create lesson' });
    }
  });

  // Update lesson
  apiRouter.put("/lessons/:id", async (req: Request, res: Response) => {
    try {
      const id = parseInt(req.params.id);
      const updatedLesson = await storage.updateLesson(id, req.body);
      if (!updatedLesson) {
        return res.status(404).json({ message: "Lesson not found" });
      }
      res.json(updatedLesson);
    } catch (error) {
      console.error('Error updating lesson:', error);
      res.status(500).json({ message: "Error updating lesson" });
    }
  });

  // Delete lesson
  apiRouter.delete("/lessons/:id", async (req: Request, res: Response) => {
    try {
      const id = parseInt(req.params.id);
      const success = await storage.deleteLesson(id);
      if (!success) {
        return res.status(404).json({ message: "Lesson not found" });
      }
      res.json({ message: "Lesson deleted successfully" });
    } catch (error) {
      console.error('Error deleting lesson:', error);
      res.status(500).json({ message: "Error deleting lesson" });
    }
  });

  // Health check endpoint
  apiRouter.get("/health", (req: Request, res: Response) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
  });

  // PAYMENT ROUTES

  // Create payment intent for credit packages
  apiRouter.post("/create-payment-intent", requireAuth, async (req: Request, res: Response) => {
    try {
      const { amount, metadata } = req.body;
      
      if (!amount || !metadata) {
        return res.status(400).json({ message: "Amount and metadata are required" });
      }

      console.log('Creating payment intent for credits:', { amount, metadata });
      
      const paymentIntent = await stripe.paymentIntents.create({
        amount: Math.round(amount * 100), // Convert to cents
        currency: "usd",
        metadata: {
          ...metadata,
          userId: req.user!.id,
          type: metadata.type || 'credits'
        }
      });

      console.log('Payment intent created successfully:', paymentIntent.id);
      console.log('Client secret format:', paymentIntent.client_secret);
      
      res.json({ clientSecret: paymentIntent.client_secret });
    } catch (error: any) {
      console.error("Error creating payment intent:", error);
      res.status(500).json({ message: "Error creating payment intent: " + error.message });
    }
  });

  // AI Generation endpoints 
  apiRouter.post("/ai/generate-flashcards", async (req: Request, res: Response) => {
    try {
      const { prompt, numCards = 8, difficulty = 1 } = req.body;
      
      if (!prompt) {
        return res.status(400).json({ success: false, error: 'Prompt is required' });
      }

      const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
      
      const completion = await openai.chat.completions.create({
        model: "gpt-4o",
        messages: [
          {
            role: "system",
            content: "Generate educational flashcards based on the given topic. Return a JSON object with an array of flashcard objects, each containing 'front' and 'back' properties."
          },
          {
            role: "user", 
            content: `Create ${numCards} flashcards about: ${prompt}`
          }
        ],
        response_format: { type: "json_object" }
      });

      const result = JSON.parse(completion.choices[0].message.content || '{}');
      res.json({ success: true, flashcards: result.flashcards || [] });
    } catch (error) {
      console.error('Generate flashcards error:', error);
      res.status(500).json({ success: false, error: 'Failed to generate flashcards' });
    }
  });

  apiRouter.post("/ai/generate-quiz", async (req: Request, res: Response) => {
    try {
      const { prompt, numQuestions = 5, difficulty = 1 } = req.body;
      
      if (!prompt) {
        return res.status(400).json({ success: false, error: 'Prompt is required' });
      }

      const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
      
      const completion = await openai.chat.completions.create({
        model: "gpt-4o",
        messages: [
          {
            role: "system",
            content: "Generate educational quiz questions based on the given topic. Return a JSON object with an array of question objects, each containing 'question', 'options' (array of 4 choices), and 'correctAnswer' (index 0-3)."
          },
          {
            role: "user", 
            content: `Create ${numQuestions} multiple choice quiz questions about: ${prompt}`
          }
        ],
        response_format: { type: "json_object" }
      });

      const result = JSON.parse(completion.choices[0].message.content || '{}');
      res.json({ success: true, questions: result.questions || [] });
    } catch (error) {
      console.error('Generate quiz error:', error);
      res.status(500).json({ success: false, error: 'Failed to generate quiz' });
    }
  });

  // Advanced AI generator with multiple operations and settings
  apiRouter.post("/ai/generate-advanced", handleAdvancedAI);

  // AI content generation for lesson editor
  apiRouter.post("/ai/generate-content", async (req: Request, res: Response) => {
    try {
      const { prompt, contentType, options = {} } = req.body;

      if (!prompt) {
        return res.status(400).json({ success: false, error: 'Prompt is required' });
      }

      const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
      let result = {};

      switch (contentType) {
        case 'text':
          const textCompletion = await openai.chat.completions.create({
            model: "gpt-4o",
            messages: [
              {
                role: "system",
                content: `Generate educational text content. Format as HTML with proper headings and paragraphs. Style: ${options.style || 'educational'}, Length: ${options.length || 'medium'}.`
              },
              {
                role: "user",
                content: `Create educational content about: ${prompt}`
              }
            ],
            max_tokens: 1000,
            temperature: 0.7
          });

          result = {
            blocks: [{
              type: 'text',
              content: textCompletion.choices[0].message.content
            }]
          };
          break;

        case 'flashcards':
          const flashcardsCompletion = await openai.chat.completions.create({
            model: "gpt-4o",
            messages: [
              {
                role: "system",
                content: "Generate educational flashcards. Return JSON with 'flashcards' array containing objects with 'front', 'back', 'difficulty' (1-5), and 'tags' properties."
              },
              {
                role: "user",
                content: `Create ${options.numFlashcards || 8} flashcards about: ${prompt}`
              }
            ],
            response_format: { type: "json_object" }
          });

          const flashcardsData = JSON.parse(flashcardsCompletion.choices[0].message.content || '{}');
          result = {
            blocks: [{
              type: 'flashcard-pack',
              content: {
                title: `${prompt} Flashcard Pack`,
                cards: flashcardsData.flashcards?.map((card: any, index: number) => ({
                  id: `card-${index}`,
                  front: card.front,
                  back: card.back,
                  difficulty: card.difficulty || 1,
                  tags: card.tags || [prompt.toLowerCase()],
                  lastReviewed: null,
                  nextReview: null,
                  repetitions: 0,
                  easeFactor: 2.5,
                  interval: 1
                })) || [],
                totalCards: options.numFlashcards || 8,
                studyMode: 'spaced-repetition'
              }
            }]
          };
          break;

        case 'quiz':
          const quizCompletion = await openai.chat.completions.create({
            model: "gpt-4o",
            messages: [
              {
                role: "system",
                content: "Generate quiz questions. Return JSON with 'questions' array containing objects with 'question', 'options' (4 choices), 'correctAnswer' (index), 'explanation', and 'difficulty' properties."
              },
              {
                role: "user",
                content: `Create ${options.numQuestions || 5} quiz questions about: ${prompt}`
              }
            ],
            response_format: { type: "json_object" }
          });

          const quizData = JSON.parse(quizCompletion.choices[0].message.content || '{}');
          result = {
            blocks: [{
              type: 'interactive-quiz',
              content: {
                title: `${prompt} Quiz`,
                questions: quizData.questions?.map((q: any, index: number) => ({
                  id: `q-${index}`,
                  question: q.question,
                  type: 'multiple-choice',
                  options: q.options || ['Option A', 'Option B', 'Option C', 'Option D'],
                  correctAnswer: q.correctAnswer || 0,
                  explanation: q.explanation || 'Explanation not provided',
                  difficulty: q.difficulty || 1,
                  points: 1,
                  timeLimit: 30
                })) || [],
                totalQuestions: options.numQuestions || 5,
                passingScore: 70,
                showResults: true,
                randomizeOrder: false,
                allowRetry: true
              }
            }]
          };
          break;

        case 'lesson':
          const lessonCompletion = await openai.chat.completions.create({
            model: "gpt-4o",
            messages: [
              {
                role: "system",
                content: `Create a comprehensive lesson structure. Include introduction, main content sections, and conclusion. Theme: ${options.theme || 'standard'}, Duration: ${options.duration || 30} minutes.`
              },
              {
                role: "user",
                content: `Create a lesson plan about: ${prompt}`
              }
            ],
            max_tokens: 1500,
            temperature: 0.7
          });

          const lessonContent = lessonCompletion.choices[0].message.content || '';
          result = {
            sections: [
              {
                title: `Introduction to ${prompt}`,
                blocks: [{
                  type: 'text',
                  content: `<h2>Welcome to ${prompt}</h2>${lessonContent.substring(0, Math.min(500, lessonContent.length / 3))}`
                }]
              },
              {
                title: "Main Content",
                blocks: [{
                  type: 'text',
                  content: lessonContent.substring(Math.min(500, lessonContent.length / 3), Math.min(1000, lessonContent.length * 2 / 3))
                }]
              },
              {
                title: "Summary and Conclusion",
                blocks: [{
                  type: 'text',
                  content: lessonContent.substring(Math.min(1000, lessonContent.length * 2 / 3))
                }]
              }
            ]
          };
          break;

        default:
          return res.status(400).json({ success: false, error: 'Unsupported content type' });
      }

      res.json({ success: true, content: result });
    } catch (error) {
      console.error('AI content generation error:', error);
      res.status(500).json({ success: false, error: 'Failed to generate content' });
    }
  });

  // Get courses by author
  apiRouter.get("/courses/author/:authorId", async (req: Request, res: Response) => {
    try {
      const authorId = req.params.authorId;
      console.log("Fetching courses for author:", authorId);
      const courses = await simpleDbStorage.getCoursesByAuthor(authorId);
      console.log("Found courses:", courses.length);
      res.json(courses);
    } catch (error) {
      console.error('Error fetching courses by author:', error);
      res.status(500).json({ message: "Error fetching courses" });
    }
  });

  // Course statistics endpoint
  apiRouter.get("/courses/statistics", async (req: Request, res: Response) => {
    try {
      const courses = await simpleDbStorage.getAllCourses();
      
      const stats = {
        totalCourses: courses.length,
        publishedCourses: courses.filter(c => c.published).length,
        draftCourses: courses.filter(c => !c.published).length,
        totalEnrollments: 0,
        averageRating: 4.2,
        totalLessons: 0
      };
      
      res.json(stats);
    } catch (error) {
      console.error('Error fetching course statistics:', error);
      res.status(500).json({ message: "Error fetching statistics" });
    }
  });

  // Get lessons for a course
  apiRouter.get("/courses/:courseId/lessons", async (req: Request, res: Response) => {
    try {
      const courseId = parseInt(req.params.courseId);
      const lessons = await simpleDbStorage.getLessonsByCourse(courseId);
      res.json(lessons);
    } catch (error) {
      console.error('Error fetching lessons for course:', error);
      res.status(500).json({ message: "Error fetching lessons" });
    }
  });

  // Enrollment endpoints
  apiRouter.get("/enrollments", async (req: Request, res: Response) => {
    try {
      // Return empty array for now - all courses are accessible
      res.json([]);
    } catch (error) {
      console.error('Error fetching enrollments:', error);
      res.status(500).json({ message: "Error fetching enrollments" });
    }
  });

  apiRouter.post("/enrollments", async (req: Request, res: Response) => {
    try {
      const { courseId } = req.body;
      // Simulate successful enrollment
      res.json({ 
        success: true, 
        message: "Successfully enrolled in course",
        courseId 
      });
    } catch (error) {
      console.error('Error enrolling in course:', error);
      res.status(500).json({ message: "Error enrolling in course" });
    }
  });

  // Credit system endpoints
  apiRouter.get("/credits/balance", getUserCredits);
  apiRouter.get("/credits/cost-estimates", getCostEstimates);

  // Update credit purchase to add credits after successful payment
  apiRouter.post("/webhook/stripe-credits", async (req: Request, res: Response) => {
    try {
      const event = req.body;
      
      if (event.type === 'payment_intent.succeeded') {
        const paymentIntent = event.data.object;
        
        if (paymentIntent.metadata.type === 'credits') {
          // For demo purposes, we'll add credits to the demo user
          // In production, you'd track user sessions or use customer IDs
          const credits = parseInt(paymentIntent.metadata.credits);
          const demoUserId = '123456'; // Demo user ID
          
          if (credits) {
            await CreditSystem.addCredits(demoUserId, credits, 'stripe_purchase');
            console.log(`Added ${credits} credits to user ${demoUserId}`);
          }
        }
      }
      
      res.json({ received: true });
    } catch (error: any) {
      console.error("Stripe webhook error:", error);
      res.status(500).json({ error: error.message });
    }
  });

  // Advanced AI generation with credit system
  apiRouter.post("/ai/generate-advanced", async (req: Request, res: Response) => {
    try {
      const request = req.body;
      
      if (!request.operation) {
        return res.status(400).json({ error: 'Operation is required' });
      }

      // Set default quality if not provided
      if (!request.quality) {
        request.quality = 'basic';
      }

      // For credit-based generation, we need a simplified implementation
      const userId = req.isAuthenticated() ? req.user.id : undefined;
      
      if (userId) {
        // Check credits before generation
        const aiModel = request.quality === 'premium' ? 'gpt-4' : 
                      request.quality === 'high' ? 'gpt-4-turbo' : 'gpt-3.5-turbo';
        const operationType = request.targetBlockType === 'flashcard' ? 'flashcard' :
                             request.targetBlockType === 'quiz' ? 'quiz' : 'text';
        
        const creditCheck = await CreditSystem.hasEnoughCredits(userId, operationType, aiModel);
        if (!creditCheck.hasEnough) {
          return res.status(402).json({
            success: false,
            error: `Insufficient credits. Required: ${creditCheck.required}, Available: ${creditCheck.available}`,
            creditsRequired: creditCheck.required,
            creditsAvailable: creditCheck.available
          });
        }
      }

      // Simplified generation for now - just return success with credit cost info
      const result = {
        success: true,
        content: { 
          text: `Generated ${request.targetBlockType} content with ${request.quality} quality`,
          creditsUsed: userId ? CreditSystem.calculateCreditCost(
            request.targetBlockType === 'flashcard' ? 'flashcard' :
            request.targetBlockType === 'quiz' ? 'quiz' : 'text',
            request.quality === 'premium' ? 'gpt-4' : 
            request.quality === 'high' ? 'gpt-4-turbo' : 'gpt-3.5-turbo'
          ) : 0
        },
        blockType: request.targetBlockType,
        metadata: {
          operation: request.operation,
          quality: request.quality,
          aiModel: request.quality === 'premium' ? 'gpt-4' : 
                   request.quality === 'high' ? 'gpt-4-turbo' : 'gpt-3.5-turbo'
        }
      };

      // Deduct credits if user is authenticated
      if (userId) {
        const tokensUsed = 100; // Estimated
        const operationType = request.targetBlockType === 'flashcard' ? 'flashcard' :
                             request.targetBlockType === 'quiz' ? 'quiz' : 'text';
        const aiModel = request.quality === 'premium' ? 'gpt-4' : 
                       request.quality === 'high' ? 'gpt-4-turbo' : 'gpt-3.5-turbo';
        
        await CreditSystem.deductCredits(
          userId,
          operationType,
          aiModel,
          tokensUsed,
          result.content,
          `Generated ${operationType} using ${request.quality} quality`
        );
      }
      
      res.json(result);
    } catch (error: any) {
      console.error('Advanced generation error:', error);
      res.status(500).json({ 
        success: false,
        error: error.message || 'Generation failed' 
      });
    }
  });

  // Language content generation endpoint
  apiRouter.post("/ai/generate-language-content", async (req: Request, res: Response) => {
    try {
      const { contentType, prompt, settings, contentSettings, courseId } = req.body;
      const userId = req.session?.user?.id;

      if (!process.env.OPENAI_API_KEY) {
        return res.status(500).json({ 
          success: false, 
          error: 'OpenAI API key not configured' 
        });
      }

      const openai = new OpenAI({ 
        apiKey: process.env.OPENAI_API_KEY 
      });

      // Build content-specific prompts
      let systemPrompt = '';
      let userPrompt = '';
      
      const targetLang = settings.targetLanguage || 'en';
      const proficiency = settings.proficiencyLevel || 'A1';
      const tone = settings.contentTone || 'friendly';
      
      switch (contentType) {
        case 'vocabulary-flashcards':
          systemPrompt = `You are a language learning content creator. Create vocabulary flashcards for ${targetLang} language learning at ${proficiency} level. Use a ${tone} tone.`;
          userPrompt = `Create ${contentSettings.vocabularyCount || 10} vocabulary flashcards about "${prompt}". 
          
          Return JSON with this structure:
          {
            "title": "Vocabulary: [Topic]",
            "flashcards": [
              {
                "word": "target language word",
                "translation": "native language translation", 
                "example": "example sentence in target language",
                "pronunciation": "phonetic pronunciation",
                "difficulty": "beginner|intermediate|advanced"
              }
            ]
          }`;
          break;
          
        case 'mini-dialog':
          systemPrompt = `You are a language learning content creator. Create realistic conversational dialogues for ${targetLang} language learning at ${proficiency} level.`;
          userPrompt = `Create a mini-dialog about "${prompt}" with ${contentSettings.dialogLength || 6} exchanges between two people (A and B).
          
          Return JSON with this structure:
          {
            "title": "Dialog: [Topic]",
            "dialog": [
              {
                "speaker": "A",
                "text": "dialogue line in target language",
                "translation": "translation in native language"
              }
            ],
            "vocabulary": [
              {
                "word": "key word",
                "translation": "translation"
              }
            ]
          }`;
          break;
          
        case 'reading-text':
          systemPrompt = `You are a language learning content creator. Create reading comprehension texts for ${targetLang} language learning at ${proficiency} level.`;
          userPrompt = `Create a reading text about "${prompt}" with approximately ${contentSettings.textLength || 150} words.
          
          Return JSON with this structure:
          {
            "title": "Reading: [Topic]",
            "text": "full reading text in target language",
            "vocabulary": [
              {
                "word": "difficult word",
                "translation": "translation",
                "context": "how it's used in the text"
              }
            ],
            "comprehensionQuestions": [
              {
                "question": "comprehension question",
                "answer": "correct answer",
                "type": "multiple-choice|true-false|short-answer"
              }
            ]
          }`;
          break;
          
        case 'mixed-quiz':
          systemPrompt = `You are a language learning content creator. Create comprehensive quizzes for ${targetLang} language learning at ${proficiency} level.`;
          userPrompt = `Create a mixed quiz about "${prompt}" with ${contentSettings.quizQuestions || 5} questions of different types.
          
          Return JSON with this structure:
          {
            "title": "Quiz: [Topic]",
            "questions": [
              {
                "question": "question text",
                "type": "multiple-choice|true-false|fill-blank|translation",
                "options": ["option1", "option2", "option3", "option4"],
                "correctAnswer": "correct answer",
                "explanation": "why this is correct"
              }
            ]
          }`;
          break;
          
        case 'grammar-exercises':
          systemPrompt = `You are a language learning content creator. Create grammar exercises for ${targetLang} language learning at ${proficiency} level.`;
          userPrompt = `Create grammar exercises about "${prompt}" with ${contentSettings.exerciseCount || 8} practice items.
          
          Return JSON with this structure:
          {
            "title": "Grammar: [Topic]",
            "exercises": [
              {
                "instruction": "what to do",
                "sentence": "sentence with blank or to transform",
                "correctAnswer": "correct answer",
                "explanation": "grammar rule explanation"
              }
            ]
          }`;
          break;
          
        case 'comic-strip':
          systemPrompt = `You are a creative comic strip artist and language educator. Create an engaging comic strip for ${targetLang} language learning at ${proficiency} level.`;
          userPrompt = `Create a ${contentSettings.panelCount || 4}-panel comic strip about "${prompt}" in ${targetLang}.
          Art style: ${contentSettings.artStyle || 'modern'}
          
          Return JSON with this structure:
          {
            "title": "Comic: [Title]",
            "panels": [
              {
                "panelNumber": 1,
                "sceneDescription": "visual description for AI image generation",
                "characters": ["character descriptions"],
                "dialogue": [
                  {
                    "character": "character name",
                    "text": "what they say in ${targetLang}",
                    "translation": "English translation"
                  }
                ],
                "narratorText": "optional narrator text"
              }
            ],
            "vocabularyHighlights": [
              {
                "word": "word in ${targetLang}",
                "translation": "English translation",
                "context": "how it's used in the comic"
              }
            ]
          }`;
          break;
          
        case 'video-lesson':
          systemPrompt = `You are a video content creator and language educator. Create a script for an AI-generated language learning video for ${targetLang} at ${proficiency} level.`;
          userPrompt = `Create a ${contentSettings.videoDuration || 90}-second video lesson script about "${prompt}" in ${targetLang}.
          Video style: ${contentSettings.videoStyle || 'avatar'}
          Include subtitles: ${contentSettings.includeSubtitles !== false}
          
          Return JSON with this structure:
          {
            "title": "Video: [Title]",
            "duration": ${contentSettings.videoDuration || 90},
            "scenes": [
              {
                "timestamp": "00:00-00:15",
                "visualDescription": "what the AI should generate visually",
                "narration": "what the narrator says in ${targetLang}",
                "subtitles": "subtitle text if enabled",
                "onScreenText": "any text overlays"
              }
            ],
            "vocabulary": [
              {
                "word": "key word in ${targetLang}",
                "translation": "English translation",
                "timestamp": "when it appears"
              }
            ],
            "interactiveCheckpoints": [
              {
                "timestamp": "00:30",
                "question": "comprehension question",
                "options": ["A", "B", "C"],
                "correctAnswer": "A"
              }
            ]
          }`;
          break;
          
        default:
          return res.status(400).json({ 
            success: false, 
            error: 'Unsupported content type' 
          });
      }

      // Generate content with OpenAI
      const completion = await openai.chat.completions.create({
        model: "gpt-4o", // the newest OpenAI model is "gpt-4o" which was released May 13, 2024. do not change this unless explicitly requested by the user
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt }
        ],
        response_format: { type: "json_object" },
        temperature: settings.creativity || 0.7,
        max_tokens: 2000
      });

      const generatedContent = JSON.parse(completion.choices[0].message.content || '{}');
      
      // Calculate and deduct credits if user is authenticated
      if (userId) {
        const tokensUsed = completion.usage?.total_tokens || 500;
        await CreditSystem.deductCredits(
          userId,
          'text',
          'gpt-4o',
          tokensUsed,
          generatedContent,
          `Generated ${contentType} content`
        );
      }

      res.json({
        success: true,
        title: generatedContent.title || `Generated ${contentType}`,
        content: generatedContent,
        metadata: {
          contentType,
          tokensUsed: completion.usage?.total_tokens || 0,
          model: 'gpt-4o'
        }
      });
      
    } catch (error: any) {
      console.error('Language content generation error:', error);
      res.status(500).json({ 
        success: false, 
        error: error.message || 'Content generation failed' 
      });
    }
  });

  // Advanced AI routes
  apiRouter.post("/ai/suggestions", generateAISuggestions);
  apiRouter.post("/ai/advanced-generate", handleAdvancedAI);
  apiRouter.post("/ai/analyze-content", analyzeContentQuality);

  app.use("/api", apiRouter);
}