import express, { Express, Request, Response, Router } from "express";
import OpenAI from "openai";
import multer from "multer";
import { z } from "zod";
import { createInsertSchema } from "drizzle-zod";
import path from "path";
import fs from "fs";
import * as schema from "../shared/schema";
import { simpleDbStorage } from "./db-storage-simple";
import { generateAISuggestions, handleAdvancedGeneration as handleAdvancedAI, analyzeContentQuality } from "./ai-advanced";
import { CreditSystem, getUserCredits, getCostEstimates } from "./credit-system-complete";
import { enhancedImageService } from "./enhanced-image-service";
import Stripe from "stripe";
import { requireAuth } from "./auth";

if (!process.env.STRIPE_SECRET_KEY) {
  throw new Error('Missing required Stripe secret: STRIPE_SECRET_KEY');
}
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY, {
  apiVersion: "2025-05-28.basil",
});

const upload = multer({ 
  dest: 'uploads/',
  storage: multer.memoryStorage() // Store in memory for PDF processing
});

export async function registerSimpleRoutes(app: Express) {
  const apiRouter = Router();
  
  // Test database connection before registering routes
  let storage;
  try {
    storage = simpleDbStorage;
    // Test if storage is working
    await storage.getAllCourses();
  } catch (error) {
    console.error('Database not available during route registration:', error);
    
    // Register minimal routes that don't require database
    apiRouter.get("/health", (req, res) => {
      res.json({ status: "healthy", database: "unavailable" });
    });
    
    apiRouter.get("/status", (req, res) => {
      res.json({ 
        status: "server_running", 
        database: "unavailable",
        message: "Database connection failed, limited functionality available" 
      });
    });
    
    app.use("/api", apiRouter);
    return;
  }

  // Serve uploaded images and audio as static files
  app.use('/uploads/images', express.static(path.join(process.cwd(), 'uploads/images')));
  app.use('/uploads/audio', express.static(path.join(process.cwd(), 'uploads/audio')));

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

  // Get language courses for a specific language
  apiRouter.get("/courses/language/:languageId", async (req: Request, res: Response) => {
    try {
      const languageId = req.params.languageId;
      const courses = await storage.getLanguageCourses(languageId);
      res.json(courses);
    } catch (error) {
      console.error('Get language courses error:', error);
      res.status(500).json({ success: false, error: 'Failed to get language courses' });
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
      console.log('Creating lesson with data:', JSON.stringify(lessonData, null, 2));
      
      // Validate required fields
      if (!lessonData.title) {
        return res.status(400).json({ error: 'Title is required' });
      }
      if (!lessonData.courseId) {
        return res.status(400).json({ error: 'Course ID is required' });
      }
      if (!lessonData.content) {
        return res.status(400).json({ error: 'Content is required' });
      }
      
      const lesson = await storage.createLesson(lessonData);
      console.log('Lesson created successfully:', lesson);
      res.json(lesson);
    } catch (error: any) {
      console.error('Create lesson error:', error);
      res.status(500).json({ error: 'Failed to create lesson', details: error?.message || 'Unknown error' });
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
      if (!req.isAuthenticated()) {
        return res.status(401).json({ message: "Authentication required" });
      }

      const userId = req.user?.id;
      if (!userId) {
        return res.status(400).json({ message: "User ID is required" });
      }

      const enrollments = await storage.getUserEnrollments(userId);
      res.json(enrollments);
    } catch (error) {
      console.error('Error fetching enrollments:', error);
      res.status(500).json({ message: "Error fetching enrollments" });
    }
  });

  apiRouter.post("/enrollments", async (req: Request, res: Response) => {
    try {
      const { courseId } = req.body;
      
      if (!req.isAuthenticated()) {
        return res.status(401).json({ message: "Authentication required" });
      }

      const userId = req.user?.id;
      if (!userId || !courseId) {
        return res.status(400).json({ message: "User ID and Course ID are required" });
      }

      // Get course first to check if it exists and to update enrollment count
      const course = await storage.getCourseById(courseId);
      if (!course) {
        return res.status(404).json({ message: "Course not found" });
      }

      // For now, let's just create the enrollment directly and update the course count
      // The createEnrollment method in db-storage.ts already handles duplicate checking
      try {
        const enrollmentData = {
          userId,
          courseId,
          progress: 0,
          completed: false,
        };

        // Try to create enrollment - if it fails due to duplicate, that's fine
        const enrollment = await storage.createEnrollment(userId, courseId);

        // The db-storage.ts createEnrollment method already updates the course count
        // But let's make sure by updating it here too
        await storage.updateCourse(courseId, {
          enrollmentCount: (course.enrollmentCount || 0) + 1
        });

        res.json({ 
          success: true, 
          message: "Successfully enrolled in course",
          courseId,
          enrollment
        });
      } catch (enrollmentError: any) {
        // If it's a duplicate error, return success anyway
        if (enrollmentError.message && enrollmentError.message.includes('duplicate')) {
          return res.json({ 
            success: true, 
            message: "Already enrolled in course",
            courseId 
          });
        }
        throw enrollmentError;
      }
    } catch (error) {
      console.error('Error enrolling in course:', error);
      res.status(500).json({ message: "Error enrolling in course" });
    }
  });

  // Enrolled user course features
  apiRouter.get("/users/:userId/courses/:courseId/stats", async (req: Request, res: Response) => {
    try {
      const { userId, courseId } = req.params;
      
      if (!req.isAuthenticated() || req.user?.id !== userId) {
        return res.status(401).json({ message: "Unauthorized" });
      }

      // Get user study stats for this course
      const stats = await storage.getUserStudyStats(userId, parseInt(courseId));
      res.json(stats || {
        currentStreak: 0,
        longestStreak: 0,
        totalStudyDays: 0,
        totalLessonsCompleted: 0,
        totalQuizzesCompleted: 0,
        averageScore: 0,
        lastStudyDate: null
      });
    } catch (error) {
      console.error('Error fetching user stats:', error);
      res.status(500).json({ message: "Error fetching stats" });
    }
  });

  apiRouter.get("/users/:userId/courses/:courseId/achievements", async (req: Request, res: Response) => {
    try {
      const { userId, courseId } = req.params;
      
      if (!req.isAuthenticated() || req.user?.id !== userId) {
        return res.status(401).json({ message: "Unauthorized" });
      }

      // Get user achievements for this course
      const achievements = await storage.getUserAchievements(userId, parseInt(courseId));
      res.json(achievements || []);
    } catch (error) {
      console.error('Error fetching achievements:', error);
      res.status(500).json({ message: "Error fetching achievements" });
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

  // Advanced AI routes
  apiRouter.post("/ai/suggestions", generateAISuggestions);
  apiRouter.post("/ai/advanced-generate", handleAdvancedAI);
  apiRouter.post("/ai/analyze-content", analyzeContentQuality);

  // Language lesson content generation
  apiRouter.post("/ai/generate-lesson-content", async (req: Request, res: Response) => {
    try {
      const { preset, topic, difficulty, count, type, language, nativeLanguage, comicStyle, comicLayout, comicTheme } = req.body;
      
      if (!topic) {
        return res.status(400).json({ success: false, error: 'Topic is required' });
      }

      // Check if OpenAI API key is available
      if (!process.env.OPENAI_API_KEY) {
        return res.status(500).json({ success: false, error: 'OpenAI API key not configured' });
      }

      const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
      let result = {};

      if (type === 'flashcards' || preset === 'flashcard') {
        // Generate flashcards
        const flashcardPrompt = `Create ${count || 5} bilingual flashcards for language learning about "${topic}" at ${difficulty || 'intermediate'} level.
        
        Target Language (learning): ${language || 'English'}
        Native Language (interface): ${nativeLanguage || 'English'}
        
        IMPORTANT: Return ONLY valid JSON - no markdown formatting, no code blocks, no explanations.
        
        Create flashcards that help learn ${language || 'English'} vocabulary and phrases:
        - Front: Question or prompt in ${nativeLanguage || 'English'} 
        - Back: Answer or translation in ${language || 'English'}
        - Focus on practical vocabulary and phrases for ${topic}
        - Make content appropriate for ${difficulty || 'intermediate'} level learners
        
        Return exactly this format:
        [
          {"front": "How do you say 'hello' in ${language || 'English'}?", "back": "Hello / Hola / Bonjour"},
          {"front": "What is '${topic}' vocabulary in ${language || 'English'}?", "back": "Relevant vocabulary"}
        ]`;

        const completion = await openai.chat.completions.create({
          model: "gpt-4o",
          messages: [
            { role: "system", content: "You are an expert language education content creator. Create high-quality flashcards that help students learn effectively." },
            { role: "user", content: flashcardPrompt }
          ],
          max_tokens: 1000,
          temperature: 0.7
        });

        try {
          let responseContent = completion.choices[0].message.content || '[]';
          
          // Clean up JSON formatting - remove markdown code blocks
          responseContent = responseContent
            .replace(/```json\s*/g, '')
            .replace(/```\s*/g, '')
            .replace(/^[\s\n]*/, '')
            .replace(/[\s\n]*$/, '')
            .trim();
          
          const flashcards = JSON.parse(responseContent);
          result = { flashcards };
        } catch (parseError) {
          console.error('Failed to parse flashcards JSON:', parseError);
          console.error('Raw flashcards response:', completion.choices[0].message.content);
          result = { flashcards: [] };
        }

      } else if (type === 'adaptive-quiz' || preset === 'quiz') {
        // Generate quiz questions
        const quizPrompt = `Create ${count || 5} bilingual quiz questions for language learning about "${topic}" at ${difficulty || 'intermediate'} level.
        
        Target Language (learning): ${language || 'English'}
        Native Language (interface): ${nativeLanguage || 'English'}
        
        IMPORTANT: Return ONLY valid JSON - no markdown formatting, no code blocks, no explanations.
        
        Create quiz questions that test ${language || 'English'} language skills:
        - Questions can be in ${nativeLanguage || 'English'} asking about ${language || 'English'} content
        - Or questions in ${language || 'English'} testing comprehension
        - Options should include vocabulary and phrases in ${language || 'English'}
        - Focus on practical language use for ${topic}
        - Make content appropriate for ${difficulty || 'intermediate'} level learners
        
        Return exactly this format:
        [
          {
            "question": "How do you say 'good morning' in ${language || 'English'}?",
            "options": ["Good evening", "Good morning", "Good night", "Goodbye"],
            "correct_answer": "Good morning"
          }
        ]`;

        const completion = await openai.chat.completions.create({
          model: "gpt-4o",
          messages: [
            { role: "system", content: "You are an expert quiz creator for language learning. Create challenging but fair questions." },
            { role: "user", content: quizPrompt }
          ],
          max_tokens: 1000,
          temperature: 0.7
        });

        try {
          let responseContent = completion.choices[0].message.content || '[]';
          
          // Clean up JSON formatting - remove markdown code blocks
          responseContent = responseContent
            .replace(/```json\s*/g, '')
            .replace(/```\s*/g, '')
            .replace(/^[\s\n]*/, '')
            .replace(/[\s\n]*$/, '')
            .trim();
          
          const quiz = JSON.parse(responseContent);
          result = { quiz };
        } catch (parseError) {
          console.error('Failed to parse quiz JSON:', parseError);
          console.error('Raw quiz response:', completion.choices[0].message.content);
          result = { quiz: [] };
        }

      } else if (type === 'text-content' || preset === 'text') {
        // Generate text content
        const textPrompt = `Create educational text content about "${topic}" at ${difficulty || 'intermediate'} level${language ? ` in ${language}` : ''}.
        Write 2-3 paragraphs that are informative, engaging, and suitable for language learning.
        Focus on clear, accessible language with proper grammar and structure.
        ${language && language !== 'english' ? `Write the entire content in ${language} language.` : ''}`;

        const completion = await openai.chat.completions.create({
          model: "gpt-4o",
          messages: [
            { role: "system", content: "You are an expert educational content writer specializing in language learning materials." },
            { role: "user", content: textPrompt }
          ],
          max_tokens: 800,
          temperature: 0.7
        });

        result = { text: completion.choices[0].message.content || '' };

      } else if (type === 'comic-strip' || preset === 'comic') {
        // Enhanced Interactive Comic Generation with educational modes
        const { comicInteractionMode = 'story', comicEducationalFocus = 'vocabulary' } = req.body;
        
        const panelCount = comicLayout === '2x2' ? 4 : comicLayout === '3-panel' ? 3 : comicLayout === '6-panel' ? 6 : 4;
        
        const comicPrompt = `Create an interactive educational comic strip for language learning about "${topic}" at ${difficulty || 'intermediate'} level${language ? ` in ${language}` : ''}.

        EDUCATIONAL SPECIFICATIONS:
        - Interaction Mode: ${comicInteractionMode}
        - Educational Focus: ${comicEducationalFocus}
        - Panels: ${panelCount}
        - Style: ${comicStyle || 'cartoon'}
        - Theme: ${comicTheme || 'colorful'}
        
        INTERACTIVE FEATURES REQUIRED:
        ${comicInteractionMode === 'quiz' ? '- Include comprehension questions for each panel' : ''}
        ${comicInteractionMode === 'vocabulary' ? '- Highlight key vocabulary with definitions' : ''}
        ${comicInteractionMode === 'fill-blank' ? '- Create fill-in-the-blank dialogue exercises' : ''}
        ${comicInteractionMode === 'pronunciation' ? '- Include pronunciation practice opportunities' : ''}
        ${comicInteractionMode === 'translation' ? '- Provide translation exercises and reveals' : ''}
        
        EDUCATIONAL FOCUS:
        ${comicEducationalFocus === 'vocabulary' ? '- Focus on introducing and reinforcing new vocabulary' : ''}
        ${comicEducationalFocus === 'grammar' ? '- Highlight specific grammar patterns and structures' : ''}
        ${comicEducationalFocus === 'culture' ? '- Include cultural context and social situations' : ''}
        ${comicEducationalFocus === 'pronunciation' ? '- Emphasize phonetic elements and sound patterns' : ''}

        INTERACTION MODE GUIDELINES:
        ${comicInteractionMode === 'story' ? '- Create a clear narrative story with simple dialogue' : ''}
        ${comicInteractionMode === 'quiz' ? '- Include questions and multiple choice options in dialogue' : ''}
        ${comicInteractionMode === 'fill-blank' ? '- Create dialogue with key words that can be removed for fill-in exercises' : ''}
        ${comicInteractionMode === 'vocabulary' ? '- Emphasize key vocabulary words and include definitions' : ''}
        ${comicInteractionMode === 'pronunciation' ? '- Focus on phonetic elements and sound patterns' : ''}
        ${comicInteractionMode === 'translation' ? '- Include parallel native language translations' : ''}

        EDUCATIONAL FOCUS GUIDELINES:
        ${comicEducationalFocus === 'vocabulary' ? '- Highlight 5-8 new vocabulary words with context' : ''}
        ${comicEducationalFocus === 'grammar' ? '- Demonstrate specific grammar patterns in dialogue' : ''}
        ${comicEducationalFocus === 'pronunciation' ? '- Include phonetic hints and rhythm patterns' : ''}
        ${comicEducationalFocus === 'cultural' ? '- Include cultural context and social interactions' : ''}
        ${comicEducationalFocus === 'conversation' ? '- Focus on natural conversational patterns' : ''}
        ${comicEducationalFocus === 'idioms' ? '- Include common idioms and expressions' : ''}

        IMPORTANT: Return ONLY valid JSON, no markdown formatting or code blocks.
        
        Return a JSON object with:
        1. "scenario": Brief educational story description
        2. "learningObjectives": What students will learn from this comic
        3. "keyWords": Array of important vocabulary words (if vocabulary focus)
        4. "panels": Array of panel objects with enhanced properties:
           - "description": Visual scene description for DALL-E
           - "dialogue": Character speech in target language
           - "translation": Translation if translation mode
           - "keyWords": Important words in this panel
           - "interactionHint": Educational interaction suggestion
        
        Example format:
        {
          "scenario": "A student learning restaurant vocabulary through ordering food",
          "learningObjectives": "Learn restaurant vocabulary, practice polite requests, understand menu terms",
          "keyWords": ["menu", "order", "please", "thank you", "delicious"],
          "panels": [
            {
              "description": "A friendly student entering a cozy restaurant with a waiter greeting them",
              "dialogue": "Good evening! Welcome to our restaurant. Do you have a reservation?",
              "translation": "Dobry wieczór! Witamy w naszej restauracji. Czy ma Pan rezerwację?",
              "keyWords": ["restaurant", "reservation", "welcome"],
              "interactionHint": "Click words to hear pronunciation"
            }
          ]
        }`;

        const scenarioCompletion = await openai.chat.completions.create({
          model: "gpt-4o",
          messages: [
            { role: "system", content: "You are an expert educational comic writer. Create engaging, educational comic scenarios that help students learn through visual storytelling. Always return valid JSON format." },
            { role: "user", content: comicPrompt }
          ],
          max_tokens: 1000,
          temperature: 0.7,
          response_format: { type: "json_object" }
        });

        try {
          let responseContent = scenarioCompletion.choices[0].message.content || '{}';
          
          // Remove any markdown formatting that might interfere with JSON parsing
          responseContent = responseContent
            .replace(/```json\s*/g, '')
            .replace(/```\s*/g, '')
            .replace(/^[\s\n]*/, '')
            .replace(/[\s\n]*$/, '')
            .trim();
          
          // Find JSON object in the response
          const jsonMatch = responseContent.match(/\{[\s\S]*\}/);
          if (jsonMatch) {
            responseContent = jsonMatch[0];
          }
          
          console.log('Cleaned comic JSON:', responseContent);
          const comicScenario = JSON.parse(responseContent);
          
          // Generate coherent comic panels using img2img pipeline
          const panelsWithImages = [];
          
          try {
            console.log('Generating coherent comic panels using img2img pipeline');
            
            // Extract scene descriptions for image generation
            const sceneDescriptions = comicScenario.panels?.map((panel: any) => panel.description) || [];
            
            // Generate all panel images using the new coherent pipeline
            const panelImageUrls = await enhancedImageService.generateComicPanels(
              comicStyle,
              sceneDescriptions,
              comicTheme
            );
            
            // Combine generated images with panel data
            for (let i = 0; i < comicScenario.panels?.length; i++) {
              const panel = comicScenario.panels[i];
              const imageUrl = panelImageUrls[i] || null;
              
              panelsWithImages.push({
                ...panel,
                imageUrl: imageUrl,
                panelNumber: i + 1
              });
            }
            
            console.log(`Generated ${panelsWithImages.length} coherent comic panels`);
            
          } catch (imageError) {
            console.error('Failed to generate coherent comic panels:', imageError);
            console.error('Image error details:', {
              message: imageError.message,
              stack: imageError.stack,
              comicStyle,
              comicTheme,
              sceneDescriptions: sceneDescriptions?.length || 0
            });
            
            // Fallback to individual panel generation
            console.log('Falling back to individual panel generation...');
            
            for (let i = 0; i < comicScenario.panels?.length; i++) {
              const panel = comicScenario.panels[i];
              let imageUrl = null;
              
              try {
                console.log(`Generating fallback image for panel ${i + 1}: ${panel.description}`);
                
                imageUrl = await enhancedImageService.generateAndSaveComicImage(
                  panel.description,
                  comicStyle,
                  comicTheme
                );
                
                console.log(`Fallback image URL for panel ${i + 1}: ${imageUrl}`);
              } catch (fallbackError) {
                console.error(`Failed to generate fallback image for panel ${i + 1}:`, fallbackError);
                imageUrl = null;
              }
              
              panelsWithImages.push({
                ...panel,
                imageUrl: imageUrl,
                panelNumber: i + 1
              });
            }
          }

          result = {
            scenario: comicScenario.scenario,
            learningObjectives: comicScenario.learningObjectives,
            keyWords: comicScenario.keyWords,
            panels: panelsWithImages,
            style: comicStyle,
            layout: comicLayout,
            theme: comicTheme,
            interactionMode: comicInteractionMode,
            educationalFocus: comicEducationalFocus
          };
        } catch (parseError) {
          console.error('Failed to parse comic scenario JSON:', parseError);
          console.error('Raw comic response:', scenarioCompletion.choices[0].message.content);
          result = { 
            scenario: "Comic generation failed",
            panels: [],
            error: "Failed to generate comic scenario"
          };
        }

      } else if (type === 'podcast-ci' || preset === 'podcast') {
        // Generate Comprehensible Input Podcast
        const podcastPrompt = `Create a short podcast script (2-3 minutes) optimized for Comprehensible Input (CI) language learning about "${topic}" at ${difficulty || 'intermediate'} level${language ? ` in ${language}` : ''}.

        Requirements:
        - Natural repetition of key vocabulary without sounding robotic
        - Simple, clear sentences appropriate for the learner level
        - Engaging storytelling or conversational format
        - Include 5-8 target vocabulary words that repeat naturally
        - Use present tense primarily for lower levels (A1-A2)
        - Include cultural context when relevant
        
        Format the response as JSON with:
        {
          "title": "Episode title",
          "script": "Full podcast script",
          "duration": "Estimated duration in minutes",
          "vocabulary": ["word1", "word2", "word3"],
          "grammar_focus": "Primary grammar point",
          "repetition_strategy": "How vocabulary is repeated",
          "level": "CEFR level",
          "transcript": "Optional: simplified transcript for A1-A2 levels"
        }

        Example style (for A2 level):
        "Hello! My name is Maria. Today, I go to the market. I need apples. I need bread. I take my bag and walk to the market. At the market, I see many apples. Red apples, green apples. I say to the seller: 'Hello! I want five apples, please.' The seller smiles. She gives me five red apples. I pay with my money. I walk home. I have apples. I am happy."

        ${language && language !== 'english' ? `Generate the entire podcast in ${language} language with natural, comprehensible input for language learners.` : ''}`;

        const completion = await openai.chat.completions.create({
          model: "gpt-4o",
          messages: [
            { role: "system", content: "You are an expert in Comprehensible Input methodology for language learning. Create engaging, level-appropriate podcast scripts that naturally repeat vocabulary and use simple, clear language structures." },
            { role: "user", content: podcastPrompt }
          ],
          max_tokens: 1200,
          temperature: 0.7,
          response_format: { type: "json_object" }
        });

        try {
          let responseContent = completion.choices[0].message.content || '{}';
          
          // Clean up JSON formatting
          responseContent = responseContent
            .replace(/```json\s*/g, '')
            .replace(/```\s*/g, '')
            .replace(/^[\s\n]*/, '')
            .replace(/[\s\n]*$/, '')
            .trim();
          
          const podcastData = JSON.parse(responseContent);
          
          result = {
            title: podcastData.title || `${topic} Podcast`,
            script: podcastData.script || 'Podcast script generation failed',
            duration: podcastData.duration || '2-3 minutes',
            vocabulary: podcastData.vocabulary || [],
            grammar_focus: podcastData.grammar_focus || 'Present tense',
            repetition_strategy: podcastData.repetition_strategy || 'Natural repetition in context',
            level: podcastData.level || difficulty || 'A2',
            transcript: podcastData.transcript || podcastData.script,
            type: 'podcast-ci'
          };
        } catch (parseError) {
          console.error('Failed to parse podcast JSON:', parseError);
          result = { 
            title: `${topic} Podcast`,
            script: completion.choices[0].message.content || 'Podcast generation failed',
            duration: '2-3 minutes',
            vocabulary: [],
            grammar_focus: 'Present tense',
            type: 'podcast-ci',
            error: 'Failed to parse podcast data'
          };
        }

      } else if (type === 'video-ci' || preset === 'video-ci') {
        // Enhanced Video CI Generation following Comprehensible Input methodology
        const videoPrompt = `Create a comprehensive Comprehensible Input video script for language learning about "${topic}" at ${difficulty || 'A2'} level${language ? ` in ${language}` : ''}.

        COMPREHENSIBLE INPUT PRINCIPLES:
        - Use i+1 methodology (slightly above current level)
        - Rich visual context before translation
        - Natural repetition without drills
        - Low affective filter (engaging, not stressful)
        - Meaningful communication over grammar drilling
        
        VIDEO SPECIFICATIONS:
        - Duration: 60-180 seconds
        - Avatar-based presentation with clear gestures
        - Scene-based visual storytelling
        - Vocabulary introduction through context
        
        RETURN VALID JSON with these fields:
        {
          "title": "Engaging video title",
          "script": "Complete video script with natural pauses and emphasis",
          "duration": "90 seconds",
          "vocabulary": ["word1", "word2", "word3"],
          "grammar_focus": "Present tense verbs",
          "level": "${difficulty || 'A2'}",
          "transcript": "Simplified transcript for reading",
          "sceneContext": "Detailed scene description",
          "avatarStyle": "realistic/cartoon style",
          "visualDescription": "Description of visual elements",
          "learningGoals": "What students will achieve",
          "sceneElements": ["gesture1", "visual1", "context1"]
        }

        Focus on natural language use with 3-5 new vocabulary words maximum.
        Include clear visual descriptions for avatar movements and scene elements.
        Ensure the content follows i+1 principle - comprehensible but slightly challenging.
        
        ${language && language !== 'english' ? `Generate the entire video content in ${language} language with natural, comprehensible input for language learners.` : ''}`;

        const completion = await openai.chat.completions.create({
          model: "gpt-4o",
          messages: [
            { role: "system", content: "You are an expert in Comprehensible Input methodology and video-based language learning. Create engaging video scripts that use visual context, natural repetition, and meaningful communication to help students acquire language naturally." },
            { role: "user", content: videoPrompt }
          ],
          max_tokens: 1200,
          temperature: 0.7,
          response_format: { type: "json_object" }
        });

        try {
          let responseContent = completion.choices[0].message.content || '{}';
          
          // Clean up JSON formatting
          responseContent = responseContent
            .replace(/```json\s*/g, '')
            .replace(/```\s*/g, '')
            .replace(/^[\s\n]*/, '')
            .replace(/[\s\n]*$/, '')
            .trim();
          
          const videoData = JSON.parse(responseContent);
          
          result = {
            title: videoData.title || `${topic} Video CI`,
            script: videoData.script || 'Video script generation failed',
            duration: videoData.duration || '90 seconds',
            vocabulary: videoData.vocabulary || [],
            grammar_focus: videoData.grammar_focus || 'Present tense',
            level: videoData.level || difficulty || 'A2',
            transcript: videoData.transcript || videoData.script,
            sceneContext: videoData.sceneContext || 'Interactive language learning scenario',
            avatarStyle: videoData.avatarStyle || 'realistic',
            visualDescription: videoData.visualDescription || 'Educational video with clear gestures and context',
            learningGoals: videoData.learningGoals || 'Comprehensible input with i+1 vocabulary acquisition',
            sceneElements: videoData.sceneElements || [],
            type: 'video-ci'
          };
        } catch (parseError) {
          console.error('Failed to parse video CI JSON:', parseError);
          result = { 
            title: `${topic} Video CI`,
            script: completion.choices[0].message.content || 'Video generation failed',
            duration: '90 seconds',
            vocabulary: [],
            grammar_focus: 'Present tense',
            type: 'video-ci',
            error: 'Failed to parse video data'
          };
        }

      } else if (type === 'picture-talk' || preset === 'picture-talk') {
        // Generate Picture Talk content with AI image
        console.log('Generating Picture Talk content...');
        
        const pictureTalkPrompt = `Create a comprehensive Picture Talk lesson for language learning about "${topic}" at ${difficulty || 'intermediate'} level${language ? ` in ${language}` : ''}.

        Picture Talk is a language learning methodology where students engage in structured conversations about images to develop vocabulary, speaking skills, and cultural understanding.

        Generate:
        1. A detailed image description prompt for AI image generation
        2. Learning objectives
        3. Key vocabulary words
        4. Sample conversation starters
        5. Educational focus areas

        Return JSON format:
        {
          "title": "Engaging Picture Talk title",
          "imagePrompt": "Detailed prompt for AI image generation showing ${topic} scene with educational context",
          "mode": "describe",
          "language": "${language || 'English'}",
          "level": "${difficulty || 'intermediate'}",
          "focusArea": "vocabulary",
          "interactionStyle": "encouraging",
          "vocabulary": ["word1", "word2", "word3", "word4", "word5"],
          "conversationStarters": ["What do you see in this image?", "Can you describe the colors/objects?", "What is happening here?"],
          "learningObjectives": "What students will learn from this Picture Talk session",
          "summary": "Brief description of the Picture Talk activity"
        }`;

        const completion = await openai.chat.completions.create({
          model: "gpt-4o",
          messages: [
            { role: "system", content: "You are an expert in Picture Talk methodology and language learning. Create engaging Picture Talk lessons that use visual context to promote natural language acquisition." },
            { role: "user", content: pictureTalkPrompt }
          ],
          max_tokens: 1000,
          temperature: 0.7,
          response_format: { type: "json_object" }
        });

        try {
          let responseContent = completion.choices[0].message.content || '{}';
          responseContent = responseContent
            .replace(/```json\s*/g, '')
            .replace(/```\s*/g, '')
            .trim();
          
          const pictureTalkData = JSON.parse(responseContent);
          
          // Generate the image using enhanced image service
          let imageUrl = null;
          try {
            console.log(`Generating Picture Talk image: ${pictureTalkData.imagePrompt}`);
            
            imageUrl = await enhancedImageService.generateAndSaveComicImage(
              pictureTalkData.imagePrompt,
              'realistic',
              'colorful'
            );
            
            console.log(`Generated Picture Talk image URL: ${imageUrl}`);
          } catch (imageError) {
            console.error('Failed to generate Picture Talk image:', imageError);
            imageUrl = null;
          }
          
          result = {
            title: pictureTalkData.title || `${topic} Picture Talk`,
            imageUrl: imageUrl,
            imagePrompt: pictureTalkData.imagePrompt,
            mode: pictureTalkData.mode || 'describe',
            language: pictureTalkData.language || language || 'English',
            level: pictureTalkData.level || difficulty || 'intermediate',
            focusArea: pictureTalkData.focusArea || 'vocabulary',
            interactionStyle: pictureTalkData.interactionStyle || 'encouraging',
            vocabulary: pictureTalkData.vocabulary || [],
            conversationStarters: pictureTalkData.conversationStarters || [],
            learningObjectives: pictureTalkData.learningObjectives || '',
            summary: pictureTalkData.summary || '',
            type: 'picture-talk'
          };
        } catch (parseError) {
          console.error('Failed to parse Picture Talk JSON:', parseError);
          result = { 
            title: `${topic} Picture Talk`,
            imagePrompt: topic,
            mode: 'describe',
            language: language || 'English',
            level: difficulty || 'intermediate',
            focusArea: 'vocabulary',
            interactionStyle: 'encouraging',
            vocabulary: [],
            type: 'picture-talk',
            error: 'Failed to generate Picture Talk content'
          };
        }

      } else if (type === 'shadowing-practice' || preset === 'shadowing') {
        // Generate shadowing practice phrases
        const shadowingPrompt = `Create ${count || 5} shadowing practice phrases for ${language || 'English'} language learners at ${difficulty || 'intermediate'} level about "${topic}".
        
        Target Language (learning): ${language || 'English'}
        Native Language (explanations): ${nativeLanguage || 'English'}
        
        Shadowing is a technique where learners listen to native audio and repeat immediately. Create phrases that are:
        - Natural and useful in everyday conversation
        - Appropriate for the learner level
        - Clear pronunciation targets
        - Progressive difficulty within the set
        
        Format as JSON:
        {
          "phrases": [
            {
              "text": "Natural phrase for repetition",
              "pronunciation": "Phonetic guide if needed",
              "difficulty": "easy/medium/hard",
              "context": "When to use this phrase"
            }
          ],
          "level": "${difficulty || 'intermediate'}",
          "focusArea": "pronunciation",
          "audioSettings": {
            "speed": "normal",
            "accent": "native"
          }
        }`;

        const completion = await openai.chat.completions.create({
          model: "gpt-4o",
          messages: [
            { role: "system", content: "You are an expert in shadowing methodology for language learning. Create natural, useful phrases that help learners improve pronunciation and fluency." },
            { role: "user", content: shadowingPrompt }
          ],
          max_tokens: 1000,
          temperature: 0.7,
          response_format: { type: "json_object" }
        });

        try {
          // Clean up the response - remove markdown code blocks if present
          let cleanContent = completion.choices[0].message.content || '{}';
          cleanContent = cleanContent.replace(/```json\s*/g, '').replace(/```\s*/g, '').trim();
          
          // Parse the cleaned JSON
          const shadowingData = JSON.parse(cleanContent);
          result = {
            phrases: shadowingData.phrases || [],
            level: shadowingData.level || difficulty || 'intermediate',
            focusArea: shadowingData.focusArea || 'pronunciation',
            audioSettings: shadowingData.audioSettings || { speed: 'normal', accent: 'native' },
            type: 'shadowing-practice'
          };
        } catch (parseError) {
          console.error('Failed to parse shadowing data:', parseError);
          console.error('Raw content:', completion.choices[0].message.content);
          
          // Fallback to generating a simple response
          result = {
            phrases: [
              {
                text: `Practice saying phrases about ${topic}`,
                pronunciation: "Practice natural pronunciation",
                difficulty: "medium",
                context: `Use when learning about ${topic}`
              }
            ],
            level: difficulty || 'intermediate',
            focusArea: 'pronunciation',
            audioSettings: { speed: 'normal', accent: 'native' },
            type: 'shadowing-practice'
          };
        }

      } else if (type === 'dictation' || preset === 'dictation') {
        // Generate dictation exercises
        const dictationPrompt = `Create ${count || 5} dictation exercises for ${language || 'English'} language learners at ${difficulty || 'intermediate'} level about "${topic}".
        
        Dictation exercises help develop listening and spelling skills. Create exercises that:
        - Have clear, natural pronunciation
        - Are appropriate for the learner level
        - Include common vocabulary and spelling patterns
        - Progress from simple to more complex within the set
        
        Format as JSON:
        {
          "exercises": [
            {
              "targetText": "Text to be dictated",
              "difficulty": "easy/medium/hard",
              "hints": "Optional spelling hints",
              "vocabulary": ["key", "words"]
            }
          ],
          "level": "${difficulty || 'intermediate'}",
          "focusArea": "listening",
          "audioSettings": {
            "speed": "normal",
            "clarity": "high"
          }
        }`;

        const completion = await openai.chat.completions.create({
          model: "gpt-4o",
          messages: [
            { role: "system", content: "You are an expert in dictation exercises for language learning. Create clear, progressively challenging listening exercises." },
            { role: "user", content: dictationPrompt }
          ],
          max_tokens: 1000,
          temperature: 0.7,
          response_format: { type: "json_object" }
        });

        try {
          // Clean up the response - remove markdown code blocks if present
          let cleanContent = completion.choices[0].message.content || '{}';
          cleanContent = cleanContent.replace(/```json\s*/g, '').replace(/```\s*/g, '').trim();
          
          const dictationData = JSON.parse(cleanContent);
          result = {
            exercises: dictationData.exercises || [],
            level: dictationData.level || difficulty || 'intermediate',
            focusArea: dictationData.focusArea || 'listening',
            audioSettings: dictationData.audioSettings || { speed: 'normal', clarity: 'high' },
            type: 'dictation'
          };
        } catch (parseError) {
          console.error('Failed to parse dictation data:', parseError);
          console.error('Raw content:', completion.choices[0].message.content);
          
          // Fallback to generating a simple response
          result = {
            exercises: [
              {
                targetText: `Listen and type phrases about ${topic}`,
                difficulty: "medium",
                hints: "Focus on clear pronunciation",
                vocabulary: [topic]
              }
            ],
            level: difficulty || 'intermediate',
            focusArea: 'listening',
            audioSettings: { speed: 'normal', clarity: 'high' },
            type: 'dictation'
          };
        }

      } else if (type === 'rephrase-builder' || preset === 'rephrase') {
        // Generate rephrase challenges
        const rephrasePrompt = `Create ${count || 5} rephrase challenges for ${language || 'English'} language learners at ${difficulty || 'intermediate'} level about "${topic}".
        
        Rephrase challenges help learners express the same idea using different grammar structures. Create challenges that:
        - Start with a natural sentence
        - Specify a clear target structure (passive voice, question form, conditional, etc.)
        - Are appropriate for the learner level
        - Cover different grammar patterns
        
        Format as JSON:
        {
          "challenges": [
            {
              "original": "Original sentence to rephrase",
              "targetStructure": "Grammar structure to practice",
              "difficulty": "easy/medium/hard",
              "hints": "Optional grammar hints",
              "possibleAnswers": ["Example correct rephrase"]
            }
          ],
          "level": "${difficulty || 'intermediate'}",
          "focusArea": "grammar",
          "structureTypes": ["passive voice", "question forms", "conditional sentences"]
        }`;

        const completion = await openai.chat.completions.create({
          model: "gpt-4o",
          messages: [
            { role: "system", content: "You are an expert in grammar transformation exercises for language learning. Create challenging but achievable rephrase exercises that help learners master different sentence structures." },
            { role: "user", content: rephrasePrompt }
          ],
          max_tokens: 1000,
          temperature: 0.7,
          response_format: { type: "json_object" }
        });

        try {
          // Clean up the response - remove markdown code blocks if present
          let cleanContent = completion.choices[0].message.content || '{}';
          cleanContent = cleanContent.replace(/```json\s*/g, '').replace(/```\s*/g, '').trim();
          
          const rephraseData = JSON.parse(cleanContent);
          result = {
            challenges: rephraseData.challenges || [],
            level: rephraseData.level || difficulty || 'intermediate',
            focusArea: rephraseData.focusArea || 'grammar',
            structureTypes: rephraseData.structureTypes || ['passive voice', 'question forms'],
            type: 'rephrase-builder'
          };
        } catch (parseError) {
          console.error('Failed to parse rephrase data:', parseError);
          console.error('Raw content:', completion.choices[0].message.content);
          
          // Fallback to generating a simple response
          result = {
            challenges: [
              {
                original: `Transform sentences about ${topic}`,
                targetStructure: "Practice different grammar structures",
                difficulty: "medium",
                hints: "Focus on changing the sentence structure while keeping the meaning",
                possibleAnswers: [`Rephrased sentences about ${topic}`]
              }
            ],
            level: difficulty || 'intermediate',
            focusArea: 'grammar',
            structureTypes: ['passive voice', 'question forms'],
            type: 'rephrase-builder'
          };
        }

      } else {
        // Fallback: generate basic content
        result = {
          title: `${preset || type}: ${topic}`,
          content: `Generated content about ${topic} at ${difficulty || 'intermediate'} level.`,
        };
      }
      
      res.json(result);
    } catch (error) {
      console.error('AI generation error:', error);
      res.status(500).json({ success: false, error: 'Failed to generate content' });
    }
  });

  // PDF text extraction endpoint
  apiRouter.post("/extract-pdf-text", upload.single('pdf'), async (req: Request, res: Response) => {
    try {
      if (!req.file) {
        return res.status(400).json({ error: 'No PDF file uploaded' });
      }

      // Use pdf-parse to extract text from PDF
      const pdfParse = require('pdf-parse');
      const pdfBuffer = req.file.buffer;
      
      const data = await pdfParse(pdfBuffer);
      const extractedText = data.text;
      
      if (!extractedText || extractedText.trim().length === 0) {
        return res.status(400).json({ error: 'No text could be extracted from the PDF' });
      }

      res.json({ 
        text: extractedText,
        pages: data.numpages,
        info: data.info
      });
    } catch (error) {
      console.error('PDF text extraction error:', error);
      res.status(500).json({ error: 'Failed to extract text from PDF' });
    }
  });

  // Image regeneration endpoint
  apiRouter.post("/ai/generate-image", async (req: Request, res: Response) => {
    try {
      const { prompt, style, theme } = req.body;
      
      if (!prompt) {
        return res.status(400).json({ success: false, error: 'Prompt is required' });
      }

      console.log(`Regenerating image with prompt: ${prompt}`);
      
      // Use enhanced image service to generate and save permanently
      const permanentImageUrl = await enhancedImageService.generateAndSaveComicImage(
        prompt,
        style || 'cartoon',
        theme || 'colorful'
      );
      
      console.log(`Generated new permanent image URL: ${permanentImageUrl}`);
      
      res.json({ 
        success: true, 
        url: permanentImageUrl 
      });
    } catch (error) {
      console.error('Image regeneration error:', error);
      res.status(500).json({ success: false, error: 'Failed to regenerate image' });
    }
  });

  // Luma Labs AI video generation endpoint
  apiRouter.post("/ai/generate-video", requireAuth, async (req: Request, res: Response) => {
    try {
      const {
        language = 'English',
        scenario = 'Educational conversation',
        duration = '90s',
        cefrLevel = 'A2',
        avatarStyle = 'realistic',
        sceneSettings = 'Modern classroom',
        grammarFocus = 'Present tense',
        vocabularyLevel = 'intermediate',
        culturalContext = 'Educational setting',
        topic = 'language learning video lesson',
        difficulty = 'A2',
        preset = 'video-ci',
        aspectRatio = "16:9",
        loop = false
      } = req.body;

      // First, generate the educational content using OpenAI
      const openai = new OpenAI({
        apiKey: process.env.OPENAI_API_KEY
      });

      const videoPrompt = `Create a comprehensive Video CI (Comprehensible Input) lesson for ${language} language learners at ${cefrLevel} level.
      
      Topic: ${topic}
      Scenario: ${scenario}
      Setting: ${sceneSettings}
      Duration: ${duration}
      Avatar Style: ${avatarStyle}
      Grammar Focus: ${grammarFocus}
      Vocabulary Level: ${vocabularyLevel}
      Cultural Context: ${culturalContext}
      
      Generate a complete video lesson with:
      - Natural, comprehensible script with visual context
      - 3-5 new vocabulary words appropriate for ${cefrLevel} level
      - Clear scene descriptions for video generation
      - Learning objectives focused on comprehensible input
      
      Return JSON format:
      {
        "title": "Engaging lesson title",
        "script": "Complete video script with natural pauses and emphasis",
        "videoPrompt": "Detailed visual prompt for AI video generation describing the scene, actions, and educational context",
        "duration": "${duration}",
        "vocabulary": ["word1", "word2", "word3"],
        "grammar_focus": "${grammarFocus}",
        "level": "${cefrLevel}",
        "sceneContext": "Detailed scene description",
        "avatarStyle": "${avatarStyle}",
        "visualDescription": "Description of visual elements for video",
        "learningGoals": "What students will achieve"
      }`;

      const completion = await openai.chat.completions.create({
        model: "gpt-4o",
        messages: [
          { role: "system", content: "You are an expert in Comprehensible Input methodology and AI video generation. Create engaging video scripts with detailed visual prompts for AI video generation that use visual context, natural repetition, and meaningful communication." },
          { role: "user", content: videoPrompt }
        ],
        max_tokens: 1500,
        temperature: 0.7,
        response_format: { type: "json_object" }
      });

      let videoData;
      try {
        let responseContent = completion.choices[0].message.content || '{}';
        responseContent = responseContent
          .replace(/```json\s*/g, '')
          .replace(/```\s*/g, '')
          .trim();
        
        videoData = JSON.parse(responseContent);
      } catch (parseError) {
        console.error('Failed to parse video data:', parseError);
        return res.status(500).json({ success: false, error: 'Failed to parse video content' });
      }

      // Create the video generation prompt for Luma Labs
      const lumaPrompt = videoData.videoPrompt || `Educational video: ${videoData.script || scenario}. ${avatarStyle} style avatar in ${sceneSettings} setting, teaching ${language} language with clear gestures and visual context. Professional educational content, well-lit, engaging for language learners.`;

      // Check if Luma Labs API key is configured
      if (!process.env.LUMA_LABS_API_KEY) {
        return res.status(500).json({ success: false, error: 'Luma Labs API key not configured' });
      }

      // Generate video using Luma Labs API
      const lumaResponse = await fetch('https://api.lumalabs.ai/dream-machine/v1/generations', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${process.env.LUMA_LABS_API_KEY}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          model: "ray-1-6",
          prompt: lumaPrompt,
          aspect_ratio: aspectRatio,
          loop: loop
        })
      });

      if (!lumaResponse.ok) {
        const errorData = await lumaResponse.json();
        console.error('Luma Labs API error:', errorData);
        return res.status(500).json({ 
          success: false, 
          error: 'Failed to generate video with Luma Labs',
          details: errorData
        });
      }

      const lumaResult = await lumaResponse.json();
      
      // Return both the educational content and generation ID for polling
      res.json({
        success: true,
        generationId: lumaResult.id,
        status: 'pending',
        videoStatus: 'pending',
        message: 'Video generation started',
        ...videoData // Include all the educational content
      });

    } catch (error) {
      console.error('Luma video generation error:', error);
      res.status(500).json({ 
        success: false, 
        error: 'Failed to generate video'
      });
    }
  });

  // Check Luma Labs video generation status
  apiRouter.get("/ai/video-status/:generationId", requireAuth, async (req: Request, res: Response) => {
    try {
      const { generationId } = req.params;
      console.log('Checking video status for generation ID:', generationId);
      
      if (!process.env.LUMA_LABS_API_KEY) {
        return res.status(500).json({ success: false, error: 'Luma Labs API key not configured' });
      }

      const statusResponse = await fetch(`https://api.lumalabs.ai/dream-machine/v1/generations/${generationId}`, {
        headers: {
          'Authorization': `Bearer ${process.env.LUMA_LABS_API_KEY}`
        }
      });

      if (!statusResponse.ok) {
        const errorData = await statusResponse.json();
        return res.status(500).json({ 
          success: false, 
          error: 'Failed to check video status',
          details: errorData
        });
      }

      const statusResult = await statusResponse.json();
      console.log('Luma Labs status result:', JSON.stringify(statusResult, null, 2));
      
      const response = {
        success: true,
        status: statusResult.state,
        videoUrl: statusResult.assets?.video,
        thumbnailUrl: statusResult.assets?.image,
        generationId: statusResult.id
      };
      
      console.log('Sending response:', JSON.stringify(response, null, 2));
      res.json(response);

    } catch (error) {
      console.error('Luma status check error:', error);
      res.status(500).json({ 
        success: false, 
        error: 'Failed to check video status'
      });
    }
  });

  // Audio generation endpoint
  apiRouter.post("/ai/generate-audio", requireAuth, async (req: Request, res: Response) => {
    try {
      const { text, language = 'en', voice } = req.body;
      
      // Language-specific voice mapping
      const getVoiceForLanguage = (lang: string, customVoice?: string) => {
        if (customVoice) return customVoice;
        
        const voiceMap: { [key: string]: string } = {
          'english': 'alloy',      // Clear, neutral American English
          'spanish': 'nova',       // Warm, clear for Spanish
          'french': 'shimmer',     // Elegant for French
          'german': 'onyx',        // Clear, authoritative for German
          'italian': 'nova',       // Warm, expressive for Italian
          'portuguese': 'nova',    // Warm for Portuguese
          'polish': 'echo',        // Clear for Polish
          'russian': 'onyx',       // Deep, clear for Russian
          'chinese': 'alloy',      // Neutral for Chinese
          'japanese': 'shimmer',   // Gentle for Japanese
          'korean': 'alloy',       // Clear for Korean
          'arabic': 'fable'        // Rich, storytelling voice for Arabic
        };
        
        return voiceMap[lang] || 'alloy'; // Default to alloy
      };
      
      const selectedVoice = getVoiceForLanguage(language, voice);
      
      if (!text || typeof text !== 'string') {
        return res.status(400).json({ success: false, error: 'Text is required' });
      }

      if (!process.env.OPENAI_API_KEY) {
        return res.status(500).json({ success: false, error: 'OpenAI API key not configured' });
      }

      const openai = new OpenAI({
        apiKey: process.env.OPENAI_API_KEY
      });

      // Create audio directory if it doesn't exist
      const audioDir = path.join(process.cwd(), 'uploads/audio');
      if (!fs.existsSync(audioDir)) {
        fs.mkdirSync(audioDir, { recursive: true });
      }

      // Generate unique filename
      const timestamp = Date.now();
      const audioFileName = `podcast_${timestamp}.mp3`;
      const audioPath = path.join(audioDir, audioFileName);

      // Generate audio using OpenAI TTS
      const mp3 = await openai.audio.speech.create({
        model: "tts-1",
        voice: selectedVoice as any, // OpenAI supports: alloy, echo, fable, onyx, nova, shimmer
        input: text,
        speed: 1.0
      });

      // Save audio file
      const buffer = Buffer.from(await mp3.arrayBuffer());
      await fs.promises.writeFile(audioPath, buffer);

      // Return audio URL
      const audioUrl = `/uploads/audio/${audioFileName}`;
      
      res.json({
        success: true,
        audioUrl,
        fileName: audioFileName,
        message: 'Audio generated successfully'
      });

    } catch (error) {
      console.error('Audio generation error:', error);
      res.status(500).json({ 
        success: false, 
        error: 'Failed to generate audio'
      });
    }
  });

  // Comprehensive CI Video Generation endpoints
  
  // Generate video using exact prompt (for comprehensive generator)
  apiRouter.post("/ai/generate-video-exact", requireAuth, async (req: Request, res: Response) => {
    try {
      const {
        prompt,
        duration = '5s',
        aspectRatio = '16:9',
        loop = false
      } = req.body;

      if (!prompt) {
        return res.status(400).json({ success: false, error: 'Prompt is required' });
      }

      if (!process.env.LUMA_LABS_API_KEY) {
        return res.status(500).json({ success: false, error: 'Luma Labs API key not configured' });
      }

      console.log('Generating video with exact prompt:', prompt);

      // Generate video using Luma Labs API with the exact prompt
      const lumaResponse = await fetch('https://api.lumalabs.ai/dream-machine/v1/generations', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${process.env.LUMA_LABS_API_KEY}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          model: "ray-1-6",
          prompt: prompt,
          aspect_ratio: aspectRatio,
          loop: loop
        })
      });

      if (!lumaResponse.ok) {
        const errorData = await lumaResponse.json();
        console.error('Luma Labs API error:', errorData);
        return res.status(500).json({ 
          success: false, 
          error: 'Failed to generate video with Luma Labs',
          details: errorData
        });
      }

      const lumaResult = await lumaResponse.json();
      
      res.json({
        success: true,
        generationId: lumaResult.id,
        status: 'pending',
        videoStatus: 'pending',
        message: 'Video generation started with exact prompt'
      });

    } catch (error) {
      console.error('Exact video generation error:', error);
      res.status(500).json({ 
        success: false, 
        error: 'Failed to generate video with exact prompt'
      });
    }
  });
  
  // Generate complete AI scenario with all scenes
  apiRouter.post("/ai/generate-complete-scenario", requireAuth, async (req: Request, res: Response) => {
    try {
      const {
        projectTitle,
        targetLanguage,
        nativeLanguage,
        cefrLevel,
        theme,
        learningObjectives,
        scenesToGenerate,
        avgDurationPerScene,
        videoStyle
      } = req.body;

      if (!projectTitle || !targetLanguage) {
        return res.status(400).json({ success: false, error: 'Project title and target language are required' });
      }

      if (!process.env.OPENAI_API_KEY) {
        return res.status(500).json({ success: false, error: 'OpenAI API key not configured' });
      }

      const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

      // Generate complete scenario with all scenes
      const scenarioPrompt = `As a Comprehensible Input (CI) expert and language learning specialist, create a complete educational video scenario for language learning.

PROJECT SPECIFICATIONS:
- Title: "${projectTitle}"
- Target Language: ${targetLanguage}
- Native Language: ${nativeLanguage || 'English'}
- CEFR Level: ${cefrLevel || 'A2'}
- Theme/Topic: ${theme || 'daily life conversation'}
- Learning Objectives: ${learningObjectives || 'basic conversation skills'}
- Number of Scenes: ${scenesToGenerate || 4}
- Duration per Scene: ${avgDurationPerScene || 5} seconds
- Video Style: ${videoStyle || 'realistic'}

REQUIREMENTS:
1. Create ${scenesToGenerate || 4} connected scenes that form a complete story
2. Each scene should build on previous scenes with natural progression
3. Use appropriate ${cefrLevel || 'A2'} level vocabulary and grammar
4. Include comprehensible input techniques (repetition, visual context, gestures)
5. Create authentic, engaging dialogue that feels natural
6. Provide detailed visual contexts for each scene
7. Ensure proper language learning progression throughout

SCENE STRUCTURE:
For each scene, provide:
- Dialogue: Natural conversation in ${targetLanguage} with clear pronunciation cues
- Visual Context: Detailed setting description for AI video generation
- Mood: Emotional tone (cheerful, friendly, serious, excited, calm, confident)
- Camera: Best angle (close-up, medium-shot, wide-shot, side-angle, over-shoulder)
- Educational Focus: What specific language element this scene teaches
- Duration: Recommended duration (around ${avgDurationPerScene || 5} seconds)

Return JSON format:
{
  "scenario": {
    "title": "Generated scenario title",
    "description": "Brief scenario overview",
    "totalDuration": estimated_total_seconds,
    "learningObjectives": ["objective1", "objective2", "objective3"],
    "vocabulary": ["key word 1", "key word 2", "key word 3"],
    "grammar": ["grammar point 1", "grammar point 2"]
  },
  "scenes": [
    {
      "id": "1",
      "dialogue": "Natural dialogue in ${targetLanguage}",
      "visualContext": "Detailed visual setting description",
      "mood": "friendly",
      "camera": "medium-shot",
      "duration": ${avgDurationPerScene || 5},
      "educationalFocus": "What this scene teaches",
      "status": "pending"
    }
  ]
}

Create a coherent, engaging scenario that effectively teaches ${targetLanguage} using comprehensible input methodology. Focus on real-life situations that ${cefrLevel || 'A2'} learners encounter.`;

      const response = await openai.chat.completions.create({
        model: "gpt-4o", // the newest OpenAI model is "gpt-4o" which was released May 13, 2024. do not change this unless explicitly requested by the user
        messages: [
          { role: "system", content: "You are an expert in Comprehensible Input methodology and educational video scenario creation. Create engaging, authentic language learning scenarios with natural progression and appropriate difficulty levels." },
          { role: "user", content: scenarioPrompt }
        ],
        response_format: { type: "json_object" },
        temperature: 0.7
      });

      const result = JSON.parse(response.choices[0].message.content);

      res.json({
        success: true,
        scenario: result.scenario,
        scenes: result.scenes,
        message: `Complete ${targetLanguage} scenario generated with ${result.scenes?.length || 0} scenes`
      });

    } catch (error) {
      console.error('Complete scenario generation error:', error);
      res.status(500).json({ 
        success: false, 
        error: 'Failed to generate complete scenario: ' + error.message
      });
    }
  });

  // Generate CI video prompts for each scene
  apiRouter.post("/ai/generate-ci-video-prompts", requireAuth, async (req: Request, res: Response) => {
    try {
      const {
        projectTitle,
        targetLanguage,
        nativeLanguage,
        difficultyLevel,
        theme,
        learningObjectives,
        videoStyle,
        scenes
      } = req.body;

      if (!projectTitle || !scenes || scenes.length === 0) {
        return res.status(400).json({ success: false, error: 'Project title and scenes are required' });
      }

      if (!process.env.OPENAI_API_KEY) {
        return res.status(500).json({ success: false, error: 'OpenAI API key not configured' });
      }

      const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

      // Generate prompts for all scenes
      const promptGenerationPrompt = `As a Comprehensible Input (CI) video generation expert, create detailed AI video prompts for each scene in this language learning project. 

CRITICAL: You must use the EXACT dialogue and visual context provided for each scene. Do not create generic content - use the specific details the user provided.

Project: "${projectTitle}"
Target Language: ${targetLanguage}
Native Language: ${nativeLanguage}
CEFR Level: ${difficultyLevel}
Theme: ${theme}
Learning Objectives: ${learningObjectives}
Video Style: ${videoStyle}

Scenes to process:
${scenes.map((scene, index) => `
Scene ${index + 1}:
- Dialogue: "${scene.dialogue}"
- Mood: ${scene.mood}
- Camera: ${scene.camera}
- Duration: ${scene.duration}s
- Visual Context: ${scene.visualContext}
`).join('\n')}

For each scene, create a detailed video generation prompt that:
1. Uses the EXACT dialogue provided - do not change or generalize it
2. Incorporates the specific visual context and mood
3. Includes the camera angle specification
4. Describes the exact scene setting and character actions
5. Maintains the educational focus while being visually specific

Return JSON format:
{
  "prompts": [
    "Detailed video prompt for scene 1 that uses exact dialogue and context",
    "Detailed video prompt for scene 2 that uses exact dialogue and context",
    ...
  ],
  "visualContexts": [
    "Scene 1 visual context from user input",
    "Scene 2 visual context from user input",
    ...
  ],
  "educationalFocus": [
    "Educational focus for scene 1",
    "Educational focus for scene 2",
    ...
  ]
}

Each prompt should be 3-4 sentences describing the exact scene from the user's specifications for AI video generation. Include specific details about:
- The exact dialogue being spoken
- The specific setting and visual context
- Character actions and expressions matching the mood
- Camera angle and lighting appropriate for the scene
- Educational elements that support language learning

IMPORTANT: Do not create generic classroom or teacher scenarios - use the specific content the user provided.`;

      const completion = await openai.chat.completions.create({
        model: "gpt-4o",
        messages: [
          { role: "system", content: "You are an expert in Comprehensible Input methodology and AI video generation. Your task is to create detailed, visual prompts for AI video generation using the EXACT dialogue and visual context provided by the user. Do not create generic content or change the user's specifications - use their exact words and scenarios. Focus on creating precise, actionable video prompts that will result in videos matching the user's exact requirements." },
          { role: "user", content: promptGenerationPrompt }
        ],
        max_tokens: 2000,
        temperature: 0.3,
        response_format: { type: "json_object" }
      });

      let result;
      try {
        let responseContent = completion.choices[0].message.content || '{}';
        responseContent = responseContent
          .replace(/```json\s*/g, '')
          .replace(/```\s*/g, '')
          .trim();
        
        result = JSON.parse(responseContent);
      } catch (parseError) {
        console.error('Failed to parse prompt generation JSON:', parseError);
        return res.status(500).json({ success: false, error: 'Failed to parse prompt generation' });
      }

      res.json({
        success: true,
        prompts: result.prompts || [],
        visualContexts: result.visualContexts || [],
        educationalFocus: result.educationalFocus || []
      });

    } catch (error) {
      console.error('CI video prompt generation error:', error);
      res.status(500).json({ 
        success: false, 
        error: 'Failed to generate CI video prompts'
      });
    }
  });

  // Generate dialogue for a specific scene
  apiRouter.post("/ai/generate-scene-dialogue", requireAuth, async (req: Request, res: Response) => {
    try {
      const {
        projectTitle,
        targetLanguage,
        nativeLanguage,
        cefrLevel,
        theme,
        learningObjectives,
        sceneMood,
        sceneCamera,
        sceneDuration,
        existingDialogue,
        existingVisualContext,
        sceneIndex,
        totalScenes
      } = req.body;

      if (!projectTitle || !targetLanguage || !sceneIndex) {
        return res.status(400).json({ success: false, error: 'Project title, target language, and scene index are required' });
      }

      if (!process.env.OPENAI_API_KEY) {
        return res.status(500).json({ success: false, error: 'OpenAI API key not configured' });
      }

      const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

      const dialoguePrompt = `As a Comprehensible Input (CI) language learning expert, generate appropriate dialogue for this scene:

PROJECT CONTEXT:
- Title: ${projectTitle}
- Target Language: ${targetLanguage}
- Native Language: ${nativeLanguage}
- CEFR Level: ${cefrLevel}
- Theme: ${theme}
- Learning Objectives: ${learningObjectives}

SCENE DETAILS:
- Scene ${sceneIndex} of ${totalScenes}
- Mood: ${sceneMood}
- Camera Angle: ${sceneCamera}
- Duration: ${sceneDuration} seconds
- Current Dialogue: ${existingDialogue || 'None'}
- Visual Context: ${existingVisualContext || 'None'}

REQUIREMENTS:
1. Create natural, engaging dialogue appropriate for ${cefrLevel} level learners
2. Focus on comprehensible input principles (i+1 complexity)
3. Include natural repetition and recycling of vocabulary
4. Make dialogue fit the ${sceneDuration}-second duration
5. Match the ${sceneMood} mood and ${sceneCamera} camera perspective
6. Support the theme "${theme}" and learning objectives
7. Use authentic, conversational language native speakers would use
8. Include contextual clues for comprehension

DIALOGUE GUIDELINES:
- Keep vocabulary appropriate for ${cefrLevel} level
- Use natural speech patterns and rhythm
- Include visual cues and gestures references
- Create meaningful context for new vocabulary
- Build on previously introduced concepts
- Make it engaging and memorable

Return ONLY a JSON object with this structure:
{
  "dialogue": "Natural dialogue text appropriate for the scene duration and level"
}`;

      const completion = await openai.chat.completions.create({
        model: "gpt-4o",
        messages: [{ role: "user", content: dialoguePrompt }],
        temperature: 0.7,
        max_tokens: 500,
        response_format: { type: "json_object" }
      });

      let result;
      try {
        const responseContent = completion.choices[0].message.content || '{}';
        result = JSON.parse(responseContent);
      } catch (parseError) {
        console.error('Failed to parse dialogue generation JSON:', parseError);
        return res.status(500).json({ success: false, error: 'Failed to parse dialogue generation' });
      }

      res.json({
        success: true,
        dialogue: result.dialogue || ''
      });

    } catch (error) {
      console.error('Scene dialogue generation error:', error);
      res.status(500).json({ 
        success: false, 
        error: 'Failed to generate scene dialogue'
      });
    }
  });

  // Generate visual context for a specific scene
  apiRouter.post("/ai/generate-scene-visual-context", requireAuth, async (req: Request, res: Response) => {
    try {
      const {
        projectTitle,
        targetLanguage,
        nativeLanguage,
        cefrLevel,
        theme,
        learningObjectives,
        sceneMood,
        sceneCamera,
        sceneDuration,
        sceneDialogue,
        existingVisualContext,
        sceneIndex,
        totalScenes,
        videoStyle
      } = req.body;

      if (!projectTitle || !targetLanguage || !sceneIndex) {
        return res.status(400).json({ success: false, error: 'Project title, target language, and scene index are required' });
      }

      if (!process.env.OPENAI_API_KEY) {
        return res.status(500).json({ success: false, error: 'OpenAI API key not configured' });
      }

      const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

      const visualContextPrompt = `As a visual storytelling expert for language learning videos, create detailed visual context for this scene:

PROJECT CONTEXT:
- Title: ${projectTitle}
- Target Language: ${targetLanguage}
- Native Language: ${nativeLanguage}
- CEFR Level: ${cefrLevel}
- Theme: ${theme}
- Learning Objectives: ${learningObjectives}
- Video Style: ${videoStyle}

SCENE DETAILS:
- Scene ${sceneIndex} of ${totalScenes}
- Mood: ${sceneMood}
- Camera Angle: ${sceneCamera}
- Duration: ${sceneDuration} seconds
- Dialogue: ${sceneDialogue || 'None'}
- Current Visual Context: ${existingVisualContext || 'None'}

REQUIREMENTS:
1. Create vivid visual descriptions that support the dialogue and learning objectives
2. Include specific details about setting, characters, objects, and actions
3. Ensure visuals provide contextual clues for language comprehension
4. Match the ${videoStyle} aesthetic and ${sceneMood} mood
5. Support the ${sceneCamera} camera perspective
6. Create culturally appropriate and authentic settings
7. Include visual elements that reinforce vocabulary and concepts
8. Make descriptions clear enough for AI video generation

VISUAL CONTEXT GUIDELINES:
- Describe character appearances, expressions, and body language
- Detail the physical environment and props
- Include lighting, colors, and atmosphere
- Specify character interactions and movements
- Provide cultural context when relevant
- Ensure accessibility and inclusivity
- Support comprehensible input methodology

Return ONLY a JSON object with this structure:
{
  "visualContext": "Detailed visual description of the scene including setting, characters, actions, and atmosphere"
}`;

      const completion = await openai.chat.completions.create({
        model: "gpt-4o",
        messages: [{ role: "user", content: visualContextPrompt }],
        temperature: 0.7,
        max_tokens: 600,
        response_format: { type: "json_object" }
      });

      let result;
      try {
        const responseContent = completion.choices[0].message.content || '{}';
        result = JSON.parse(responseContent);
      } catch (parseError) {
        console.error('Failed to parse visual context generation JSON:', parseError);
        return res.status(500).json({ success: false, error: 'Failed to parse visual context generation' });
      }

      res.json({
        success: true,
        visualContext: result.visualContext || ''
      });

    } catch (error) {
      console.error('Scene visual context generation error:', error);
      res.status(500).json({ 
        success: false, 
        error: 'Failed to generate scene visual context'
      });
    }
  });

  // Video concatenation endpoint
  apiRouter.post("/ai/concatenate-videos", requireAuth, async (req: Request, res: Response) => {
    try {
      const {
        videoUrls,
        includeSubtitles,
        includeTTS,
        backgroundMusic,
        voiceStyle,
        language,
        title,
        scenes
      } = req.body;

      if (!videoUrls || videoUrls.length === 0) {
        return res.status(400).json({ success: false, error: 'Video URLs are required' });
      }

      console.log('Concatenating videos:', {
        videoCount: videoUrls.length,
        includeSubtitles,
        includeTTS,
        backgroundMusic,
        voiceStyle,
        language,
        title
      });

      // Generate synchronized TTS audio if requested
      let audioUrl = null;
      let audioPath = null;
      const sceneAudioFiles = [];
      
      if (includeTTS && scenes && scenes.length > 0) {
        try {
          if (process.env.OPENAI_API_KEY) {
            const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
            
            // Generate TTS audio for each scene individually for better synchronization
            console.log('Generating synchronized TTS audio for each scene...');
            
            for (let i = 0; i < scenes.length; i++) {
              const scene = scenes[i];
              if (scene.dialogue && scene.dialogue.trim()) {
                try {
                  console.log(`Generating TTS for scene ${i + 1}: "${scene.dialogue.substring(0, 50)}..."`);
                  
                  // Generate TTS audio for this scene
                  const audioResponse = await openai.audio.speech.create({
                    model: "tts-1",
                    voice: voiceStyle || "alloy",
                    input: scene.dialogue,
                    response_format: "mp3"
                  });

                  // Save scene audio file
                  const audioBuffer = Buffer.from(await audioResponse.arrayBuffer());
                  const sceneAudioFileName = `scene_audio_${i}_${Date.now()}.mp3`;
                  const sceneAudioPath = path.join(process.cwd(), 'uploads', 'audio', sceneAudioFileName);
                  
                  // Ensure directory exists
                  await fs.promises.mkdir(path.dirname(sceneAudioPath), { recursive: true });
                  await fs.promises.writeFile(sceneAudioPath, audioBuffer);
                  
                  sceneAudioFiles.push({
                    path: sceneAudioPath,
                    duration: scene.duration,
                    index: i
                  });
                  
                  console.log(`Generated TTS audio for scene ${i + 1}: ${sceneAudioFileName}`);
                } catch (sceneAudioError) {
                  console.error(`Failed to generate TTS for scene ${i + 1}:`, sceneAudioError);
                  // Add silent placeholder for failed scenes
                  sceneAudioFiles.push({
                    path: null,
                    duration: scene.duration,
                    index: i
                  });
                }
              } else {
                // Add silent placeholder for scenes without dialogue
                sceneAudioFiles.push({
                  path: null,
                  duration: scene.duration,
                  index: i
                });
              }
            }
            
            console.log(`Generated ${sceneAudioFiles.filter(f => f.path).length} scene audio files`);
          }
        } catch (audioError) {
          console.error('TTS generation error:', audioError);
        }
      }

      // If only one video, just return it with audio
      if (videoUrls.length === 1) {
        res.json({
          success: true,
          videoUrl: videoUrls[0],
          audioUrl: audioUrl,
          duration: scenes ? scenes.reduce((sum, scene) => sum + scene.duration, 0) : 0,
          includeSubtitles,
          includeTTS,
          backgroundMusic,
          message: 'Single video processed with audio'
        });
        return;
      }

      // For multiple videos, use a more reliable approach
      console.log('Attempting to concatenate videos:', videoUrls);
      
      // Test video accessibility first
      for (let i = 0; i < videoUrls.length; i++) {
        try {
          const testResponse = await fetch(videoUrls[i], { method: 'HEAD' });
          if (!testResponse.ok) {
            throw new Error(`Video ${i + 1} is not accessible: ${testResponse.status}`);
          }
          console.log(`Video ${i + 1} is accessible`);
        } catch (error) {
          console.error(`Video ${i + 1} accessibility check failed:`, error);
          throw new Error(`Cannot access video ${i + 1}: ${error.message}`);
        }
      }

      // For now, create a simple concatenation approach
      // Since ffmpeg has compatibility issues, we'll implement a progressive enhancement approach
      
      try {
        const { spawn } = await import('child_process');
        const outputFileName = `concatenated_${Date.now()}.mp4`;
        const outputPath = path.join(process.cwd(), 'uploads', 'videos', outputFileName);
        
        // Ensure video directory exists
        await fs.promises.mkdir(path.dirname(outputPath), { recursive: true });
        
        // Download videos to local temp files first
        const tempFiles = [];
        console.log('Downloading videos...');
        for (let i = 0; i < videoUrls.length; i++) {
          const videoUrl = videoUrls[i];
          const tempFileName = `temp_video_${i}_${Date.now()}.mp4`;
          const tempPath = path.join(process.cwd(), 'uploads', 'temp', tempFileName);
          
          // Ensure temp directory exists
          await fs.promises.mkdir(path.dirname(tempPath), { recursive: true });
          
          console.log(`Downloading video ${i + 1}...`);
          const videoResponse = await fetch(videoUrl);
          if (!videoResponse.ok) {
            throw new Error(`Failed to download video ${i + 1}: ${videoResponse.status}`);
          }
          
          const videoBuffer = Buffer.from(await videoResponse.arrayBuffer());
          await fs.promises.writeFile(tempPath, videoBuffer);
          tempFiles.push(tempPath);
          console.log(`Downloaded video ${i + 1} to ${tempPath}`);
        }

        // Create a simple concat list
        const concatListPath = path.join(process.cwd(), 'uploads', 'temp', `concat_list_${Date.now()}.txt`);
        const concatList = tempFiles.map(file => `file '${path.resolve(file)}'`).join('\n');
        await fs.promises.writeFile(concatListPath, concatList);
        console.log('Created concat list:', concatList);

        // Enhanced ffmpeg concatenation with synchronized audio overlay
        let ffmpegArgs;
        
        if (includeTTS && sceneAudioFiles.length > 0) {
          // Create synchronized audio timeline with proper timing
          console.log('Creating synchronized audio timeline...');
          
          // Create a composite audio track that matches video timing
          const audioFilterParts = [];
          let currentOffset = 0;
          
          for (let i = 0; i < sceneAudioFiles.length; i++) {
            const sceneAudio = sceneAudioFiles[i];
            if (sceneAudio.path) {
              // Add this audio at the correct timestamp
              audioFilterParts.push(`[${i + 1}]adelay=${currentOffset * 1000}|${currentOffset * 1000}[a${i}]`);
            }
            currentOffset += sceneAudio.duration;
          }
          
          // Build complex ffmpeg command with audio synchronization
          ffmpegArgs = [
            '-f', 'concat',
            '-safe', '0',
            '-i', concatListPath,  // Video input
          ];
          
          // Add audio inputs for each scene
          const validAudioFiles = sceneAudioFiles.filter(f => f.path);
          validAudioFiles.forEach(audioFile => {
            ffmpegArgs.push('-i', audioFile.path);
          });
          
          // Create complex filter for audio mixing and timing
          let audioFilter = '';
          if (validAudioFiles.length > 0) {
            const mixInputs = validAudioFiles.map((_, i) => `[a${i}]`).join('');
            audioFilter = audioFilterParts.join(';') + `;${mixInputs}amix=inputs=${validAudioFiles.length}:duration=longest[aout]`;
            
            ffmpegArgs.push(
              '-filter_complex', audioFilter,
              '-map', '0:v',      // Map video from concatenated input
              '-map', '[aout]',   // Map mixed audio output
              '-c:v', 'libx264',  // Re-encode video for compatibility
              '-c:a', 'aac',      // Re-encode audio for compatibility
              '-preset', 'fast',   // Fast encoding
              '-movflags', '+faststart', // Web optimization
              outputPath
            );
          } else {
            // No valid audio files, just process video
            ffmpegArgs.push(
              '-c:v', 'libx264',
              '-c:a', 'aac',
              '-preset', 'fast',
              '-movflags', '+faststart',
              outputPath
            );
          }
          
          console.log('Using synchronized audio overlay with', validAudioFiles.length, 'audio tracks');
        } else {
          // Standard video concatenation without synchronized audio
          ffmpegArgs = [
            '-f', 'concat',
            '-safe', '0',
            '-i', concatListPath,
            '-c:v', 'libx264',  // Re-encode video for compatibility
            '-c:a', 'aac',      // Re-encode audio for compatibility
            '-preset', 'fast',   // Fast encoding
            '-movflags', '+faststart', // Web optimization
            outputPath
          ];
        }

        console.log('Running ffmpeg with args:', ffmpegArgs);
        
        // Execute ffmpeg
        const ffmpegProcess = spawn('ffmpeg', ffmpegArgs);
        
        let ffmpegOutput = '';
        let ffmpegError = '';
        
        ffmpegProcess.stdout.on('data', (data) => {
          ffmpegOutput += data.toString();
        });
        
        ffmpegProcess.stderr.on('data', (data) => {
          ffmpegError += data.toString();
        });

        const concatenationResult = await new Promise((resolve, reject) => {
          ffmpegProcess.on('close', (code) => {
            console.log(`ffmpeg exited with code ${code}`);
            console.log('ffmpeg stdout:', ffmpegOutput);
            console.log('ffmpeg stderr:', ffmpegError);
            
            if (code === 0) {
              resolve(true);
            } else {
              reject(new Error(`ffmpeg failed with code ${code}. Error: ${ffmpegError}`));
            }
          });
        });

        // Clean up temp files and audio files
        try {
          for (const tempFile of tempFiles) {
            await fs.promises.unlink(tempFile);
          }
          await fs.promises.unlink(concatListPath);
          
          // Clean up scene audio files
          for (const sceneAudio of sceneAudioFiles) {
            if (sceneAudio.path) {
              try {
                await fs.promises.unlink(sceneAudio.path);
              } catch (audioCleanupError) {
                console.error(`Failed to cleanup audio file ${sceneAudio.path}:`, audioCleanupError);
              }
            }
          }
          
          console.log('Cleaned up temp files and audio files');
        } catch (cleanupError) {
          console.error('Cleanup error:', cleanupError);
        }

        const finalVideoUrl = `/uploads/videos/${outputFileName}`;
        console.log('Concatenation successful, final video:', finalVideoUrl);
        
        res.json({
          success: true,
          videoUrl: finalVideoUrl,
          audioUrl: null, // Audio is now embedded in video, no separate audio file needed
          duration: scenes ? scenes.reduce((sum, scene) => sum + scene.duration, 0) : 0,
          includeSubtitles,
          includeTTS,
          backgroundMusic,
          hasEmbeddedAudio: includeTTS && sceneAudioFiles.filter(f => f.path).length > 0,
          message: includeTTS && sceneAudioFiles.filter(f => f.path).length > 0 
            ? `Video created with embedded synchronized TTS audio (${sceneAudioFiles.filter(f => f.path).length} audio tracks)` 
            : 'Videos concatenated successfully with re-encoding for compatibility'
        });
        
      } catch (concatenationError) {
        console.error('Concatenation failed, falling back to first video:', concatenationError);
        
        // Fallback: return the first video with audio
        res.json({
          success: true,
          videoUrl: videoUrls[0],
          audioUrl: audioUrl,
          duration: scenes ? scenes.reduce((sum, scene) => sum + scene.duration, 0) : 0,
          includeSubtitles,
          includeTTS,
          backgroundMusic,
          message: `Concatenation failed (${concatenationError.message}), using first video with audio. Please try again or contact support.`,
          fallback: true
        });
      }

    } catch (error) {
      console.error('Video concatenation error:', error);
      res.status(500).json({ 
        success: false, 
        error: 'Failed to concatenate videos: ' + error.message
      });
    }
  });

  // Picture Talk API Routes
  app.post('/api/upload-image', upload.single('image'), async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ success: false, error: 'No image file provided' });
      }

      const fileName = `image_${Date.now()}_${req.file.originalname}`;
      const filePath = path.join('uploads', 'images', fileName);
      
      // Ensure uploads/images directory exists
      await fs.mkdir(path.join('uploads', 'images'), { recursive: true });
      
      // Move the uploaded file to the images directory
      await fs.rename(req.file.path, filePath);
      
      const imageUrl = `/uploads/images/${fileName}`;
      console.log('Image uploaded successfully:', imageUrl);
      
      res.json({
        success: true,
        url: imageUrl,
        filename: fileName
      });
    } catch (error) {
      console.error('Image upload error:', error);
      res.status(500).json({ 
        success: false, 
        error: 'Failed to upload image: ' + error.message 
      });
    }
  });

  app.post('/api/ai/start-picture-talk', async (req, res) => {
    try {
      const { imageUrl, mode, language, level, focusArea, interactionStyle } = req.body;
      
      if (!imageUrl) {
        return res.status(400).json({ success: false, error: 'Image URL is required' });
      }

      console.log('Starting Picture Talk session:', { mode, language, level, focusArea, interactionStyle });

      // Create the full image URL for OpenAI
      const fullImageUrl = `${req.protocol}://${req.get('host')}${imageUrl}`;
      
      // Create system prompt based on settings
      const systemPrompt = `You are an AI language teacher helping students practice ${language} through picture analysis. 
      
      Settings:
      - Mode: ${mode}
      - Language: ${language} 
      - Level: ${level}
      - Focus: ${focusArea}
      - Style: ${interactionStyle}
      
      Instructions:
      ${mode === 'describe' ? 'Ask the student to describe what they see in the image in the target language.' : ''}
      ${mode === 'qa' ? 'Ask engaging questions about the image to start a conversation.' : ''}
      ${mode === 'story' ? 'Ask the student to create a story based on the image.' : ''}
      ${mode === 'free-talk' ? 'Start a casual conversation about the image.' : ''}
      
      ${interactionStyle === 'socratic' ? 'Use the Socratic method - ask lots of questions to guide learning.' : ''}
      ${interactionStyle === 'corrective' ? 'Provide gentle corrections and improvements to their language.' : ''}
      ${interactionStyle === 'encouraging' ? 'Be very encouraging and supportive, focus on positive reinforcement.' : ''}
      
      Focus on ${focusArea} skills. Adapt language complexity to ${level} level.
      
      Start with a welcoming message and your first question about the image. Keep your response concise and engaging.`;

      const response = await openai.chat.completions.create({
        model: "gpt-4o", // the newest OpenAI model is "gpt-4o" which was released May 13, 2024. do not change this unless explicitly requested by the user
        messages: [
          {
            role: "system",
            content: systemPrompt
          },
          {
            role: "user",
            content: [
              {
                type: "text",
                text: "Please analyze this image and start our Picture Talk session."
              },
              {
                type: "image_url",
                image_url: {
                  url: fullImageUrl
                }
              }
            ]
          }
        ],
        max_tokens: 300
      });

      const aiMessage = response.choices[0].message.content;
      
      // Extract vocabulary from the image analysis
      const vocabularyResponse = await openai.chat.completions.create({
        model: "gpt-4o", // the newest OpenAI model is "gpt-4o" which was released May 13, 2024. do not change this unless explicitly requested by the user
        messages: [
          {
            role: "system",
            content: `Extract 5-8 key vocabulary words from this image that would be useful for a ${level} level ${language} learner. Focus on ${focusArea}. Return only the words as a JSON array.`
          },
          {
            role: "user",
            content: [
              {
                type: "image_url",
                image_url: {
                  url: fullImageUrl
                }
              }
            ]
          }
        ],
        max_tokens: 100,
        response_format: { type: "json_object" }
      });

      let vocabulary = [];
      try {
        const vocabularyData = JSON.parse(vocabularyResponse.choices[0].message.content);
        vocabulary = vocabularyData.words || vocabularyData.vocabulary || [];
      } catch (error) {
        console.error('Failed to parse vocabulary:', error);
      }

      res.json({
        success: true,
        message: aiMessage,
        vocabulary: vocabulary
      });

    } catch (error) {
      console.error('Picture Talk start error:', error);
      res.status(500).json({ 
        success: false, 
        error: 'Failed to start picture talk: ' + error.message 
      });
    }
  });

  app.post('/api/ai/continue-picture-talk', async (req, res) => {
    try {
      const { conversation, imageUrl, mode, language, level, focusArea, interactionStyle } = req.body;
      
      if (!conversation || !Array.isArray(conversation)) {
        return res.status(400).json({ success: false, error: 'Conversation history is required' });
      }

      console.log('Continuing Picture Talk conversation:', { 
        messageCount: conversation.length, 
        mode, 
        language, 
        level 
      });

      // Create the full image URL for OpenAI
      const fullImageUrl = `${req.protocol}://${req.get('host')}${imageUrl}`;
      
      // Create system prompt
      const systemPrompt = `You are an AI language teacher helping students practice ${language} through picture analysis. 
      
      Settings:
      - Mode: ${mode}
      - Language: ${language} 
      - Level: ${level}
      - Focus: ${focusArea}
      - Style: ${interactionStyle}
      
      Continue the conversation naturally. ${interactionStyle === 'corrective' ? 'Provide gentle corrections when needed.' : ''}
      ${interactionStyle === 'encouraging' ? 'Be very encouraging and supportive.' : ''}
      ${interactionStyle === 'socratic' ? 'Ask follow-up questions to deepen understanding.' : ''}
      
      Keep responses concise and engaging. Focus on ${focusArea} skills at ${level} level.`;

      // Convert conversation to OpenAI format
      const messages = [
        {
          role: "system",
          content: systemPrompt
        },
        {
          role: "user",
          content: [
            {
              type: "text",
              text: "Here's our conversation so far:"
            },
            {
              type: "image_url",
              image_url: {
                url: fullImageUrl
              }
            }
          ]
        }
      ];

      // Add conversation history
      for (const message of conversation) {
        messages.push({
          role: message.role === 'ai' ? 'assistant' : 'user',
          content: message.content
        });
      }

      const response = await openai.chat.completions.create({
        model: "gpt-4o", // the newest OpenAI model is "gpt-4o" which was released May 13, 2024. do not change this unless explicitly requested by the user
        messages: messages,
        max_tokens: 300
      });

      const aiMessage = response.choices[0].message.content;
      
      // Extract any new vocabulary from the conversation
      const userMessage = conversation[conversation.length - 1];
      let newVocabulary = [];
      
      if (userMessage && userMessage.role === 'user') {
        try {
          const vocabularyResponse = await openai.chat.completions.create({
            model: "gpt-4o", // the newest OpenAI model is "gpt-4o" which was released May 13, 2024. do not change this unless explicitly requested by the user
            messages: [
              {
                role: "system",
                content: `Extract any new vocabulary words from this student's response that would be useful for a ${level} level ${language} learner. Focus on ${focusArea}. Return only the words as a JSON array, or empty array if no new words.`
              },
              {
                role: "user",
                content: userMessage.content
              }
            ],
            max_tokens: 100,
            response_format: { type: "json_object" }
          });

          const vocabularyData = JSON.parse(vocabularyResponse.choices[0].message.content);
          newVocabulary = vocabularyData.words || vocabularyData.vocabulary || [];
        } catch (error) {
          console.error('Failed to extract new vocabulary:', error);
        }
      }

      res.json({
        success: true,
        message: aiMessage,
        newVocabulary: newVocabulary
      });

    } catch (error) {
      console.error('Picture Talk continue error:', error);
      res.status(500).json({ 
        success: false, 
        error: 'Failed to continue picture talk: ' + error.message 
      });
    }
  });

  app.post('/api/ai/generate-picture-talk-audio', async (req, res) => {
    try {
      const { conversation, language } = req.body;
      
      if (!conversation || !Array.isArray(conversation)) {
        return res.status(400).json({ success: false, error: 'Conversation is required' });
      }

      console.log('Generating Picture Talk audio:', { 
        messageCount: conversation.length, 
        language 
      });

      // Create a script with all AI responses
      const aiMessages = conversation
        .filter(msg => msg.role === 'ai')
        .map(msg => msg.content)
        .join('\n\n');

      if (!aiMessages.trim()) {
        return res.status(400).json({ success: false, error: 'No AI messages found for audio generation' });
      }

      // Language-specific voice mapping
      const voiceMap = {
        'english': 'alloy',
        'spanish': 'nova',
        'french': 'shimmer',
        'german': 'echo',
        'italian': 'fable',
        'portuguese': 'nova',
        'polish': 'echo',
        'russian': 'onyx',
        'chinese': 'alloy',
        'japanese': 'nova',
        'korean': 'shimmer',
        'arabic': 'fable'
      };

      const voice = voiceMap[language] || 'alloy';

      // Generate TTS audio
      const audioResponse = await openai.audio.speech.create({
        model: "tts-1",
        voice: voice,
        input: aiMessages,
        response_format: 'mp3'
      });

      // Save audio file
      const audioFileName = `picture_talk_${Date.now()}.mp3`;
      const audioPath = path.join('uploads', 'audio', audioFileName);
      
      // Ensure directory exists
      await fs.mkdir(path.join('uploads', 'audio'), { recursive: true });
      
      // Save the audio file
      const buffer = Buffer.from(await audioResponse.arrayBuffer());
      await fs.writeFile(audioPath, buffer);
      
      const audioUrl = `/uploads/audio/${audioFileName}`;
      console.log('Picture Talk audio generated successfully:', audioUrl);

      res.json({
        success: true,
        audioUrl: audioUrl,
        duration: Math.ceil(aiMessages.length / 10) // Rough estimate
      });

    } catch (error) {
      console.error('Picture Talk audio generation error:', error);
      res.status(500).json({ 
        success: false, 
        error: 'Failed to generate audio: ' + error.message 
      });
    }
  });

  // Language progress endpoints
  apiRouter.get("/languages", async (req: Request, res: Response) => {
    try {
      const languages = await storage.getAllLanguages();
      res.json(languages);
    } catch (error) {
      console.error('Get languages error:', error);
      res.status(500).json({ success: false, error: 'Failed to get languages' });
    }
  });

  apiRouter.get("/languages/:userId/progress", async (req: Request, res: Response) => {
    try {
      const userId = req.params.userId;
      const progress = await storage.getUserLanguageProgress(userId);
      res.json(progress);
    } catch (error) {
      console.error('Get user language progress error:', error);
      res.status(500).json({ success: false, error: 'Failed to get user language progress' });
    }
  });

  apiRouter.get("/languages/:userId/progress/:languageId", async (req: Request, res: Response) => {
    try {
      const { userId, languageId } = req.params;
      const progress = await storage.getUserLanguageProgressForLanguage(userId, languageId);
      res.json(progress);
    } catch (error) {
      console.error('Get user language progress for language error:', error);
      res.status(500).json({ success: false, error: 'Failed to get user language progress for language' });
    }
  });

  apiRouter.post("/languages/:userId/progress", async (req: Request, res: Response) => {
    try {
      const userId = req.params.userId;
      const progressData = req.body;
      const newProgress = await storage.createUserLanguageProgress({
        userId,
        ...progressData
      });
      res.json({ success: true, data: newProgress });
    } catch (error) {
      console.error('Create user language progress error:', error);
      res.status(500).json({ success: false, error: 'Failed to create user language progress' });
    }
  });

  apiRouter.put("/languages/:userId/progress/:languageId", async (req: Request, res: Response) => {
    try {
      const { userId, languageId } = req.params;
      const updateData = req.body;
      const updatedProgress = await storage.updateUserLanguageProgress(userId, languageId, updateData);
      res.json({ success: true, data: updatedProgress });
    } catch (error) {
      console.error('Update user language progress error:', error);
      res.status(500).json({ success: false, error: 'Failed to update user language progress' });
    }
  });

  // Vocabulary word endpoints
  apiRouter.get("/vocabulary-words", async (req: Request, res: Response) => {
    try {
      const userId = req.user?.id;
      if (!userId) {
        return res.status(401).json({ success: false, error: 'User not authenticated' });
      }
      const words = await storage.getUserLingqWords(userId);
      res.json(words);
    } catch (error) {
      console.error('Get user vocabulary words error:', error);
      res.status(500).json({ success: false, error: 'Failed to get user vocabulary words' });
    }
  });

  apiRouter.get("/vocabulary-words/:userId/:languageId", async (req: Request, res: Response) => {
    try {
      const { userId, languageId } = req.params;
      const words = await storage.getUserLingqWords(userId, languageId);
      res.json(words);
    } catch (error) {
      console.error('Get user vocabulary words error:', error);
      res.status(500).json({ success: false, error: 'Failed to get user vocabulary words' });
    }
  });

  apiRouter.post("/vocabulary-words", async (req: Request, res: Response) => {
    try {
      const wordData = req.body;
      const newWord = await storage.createLingqWord(wordData);
      res.json({ success: true, data: newWord });
    } catch (error) {
      console.error('Create vocabulary word error:', error);
      res.status(500).json({ success: false, error: 'Failed to create vocabulary word' });
    }
  });

  apiRouter.put("/vocabulary-words/:wordId", async (req: Request, res: Response) => {
    try {
      const wordId = parseInt(req.params.wordId);
      const updateData = req.body;
      const updatedWord = await storage.updateLingqWord(wordId, updateData);
      res.json({ success: true, data: updatedWord });
    } catch (error) {
      console.error('Update vocabulary word error:', error);
      res.status(500).json({ success: false, error: 'Failed to update vocabulary word' });
    }
  });

  apiRouter.delete("/vocabulary-words/:wordId", async (req: Request, res: Response) => {
    try {
      const wordId = parseInt(req.params.wordId);
      const deleted = await storage.deleteLingqWord(wordId);
      res.json({ success: deleted });
    } catch (error) {
      console.error('Delete vocabulary word error:', error);
      res.status(500).json({ success: false, error: 'Failed to delete vocabulary word' });
    }
  });

  // User vocabulary endpoints
  apiRouter.get("/vocabulary/:userId", async (req: Request, res: Response) => {
    try {
      const userId = req.params.userId;
      const vocabulary = await storage.getUserVocabulary(userId);
      res.json(vocabulary);
    } catch (error) {
      console.error('Get user vocabulary error:', error);
      res.status(500).json({ success: false, error: 'Failed to get user vocabulary' });
    }
  });

  apiRouter.post("/vocabulary", async (req: Request, res: Response) => {
    try {
      const vocabularyData = req.body;
      const newVocabulary = await storage.createUserVocabulary(vocabularyData);
      res.json({ success: true, data: newVocabulary });
    } catch (error) {
      console.error('Create user vocabulary error:', error);
      res.status(500).json({ success: false, error: 'Failed to create user vocabulary' });
    }
  });

  apiRouter.put("/vocabulary/:vocabularyId", async (req: Request, res: Response) => {
    try {
      const vocabularyId = parseInt(req.params.vocabularyId);
      const updateData = req.body;
      const updatedVocabulary = await storage.updateUserVocabulary(vocabularyId, updateData);
      res.json({ success: true, data: updatedVocabulary });
    } catch (error) {
      console.error('Update user vocabulary error:', error);
      res.status(500).json({ success: false, error: 'Failed to update user vocabulary' });
    }
  });

  // Lesson progress endpoints
  apiRouter.get("/lesson-progress/:userId/:lessonId", async (req: Request, res: Response) => {
    try {
      const { userId, lessonId } = req.params;
      const progress = await storage.getLessonProgress(userId, parseInt(lessonId));
      res.json(progress);
    } catch (error) {
      console.error('Get lesson progress error:', error);
      res.status(500).json({ success: false, error: 'Failed to get lesson progress' });
    }
  });

  apiRouter.post("/lesson-progress", async (req: Request, res: Response) => {
    try {
      const progressData = req.body;
      const newProgress = await storage.createLessonProgress(progressData);
      res.json({ success: true, data: newProgress });
    } catch (error) {
      console.error('Create lesson progress error:', error);
      res.status(500).json({ success: false, error: 'Failed to create lesson progress' });
    }
  });

  apiRouter.put("/lesson-progress/:userId/:lessonId", async (req: Request, res: Response) => {
    try {
      const { userId, lessonId } = req.params;
      const updateData = req.body;
      const updatedProgress = await storage.updateLessonProgress(userId, parseInt(lessonId), updateData);
      res.json({ success: true, data: updatedProgress });
    } catch (error) {
      console.error('Update lesson progress error:', error);
      res.status(500).json({ success: false, error: 'Failed to update lesson progress' });
    }
  });

  // Import and register Mentor Notes API
  try {
    const { default: mentorNotesRouter } = await import('./mentor-notes-api');
    apiRouter.use('/mentor-notes', mentorNotesRouter);
    console.log('✅ Mentor Notes API registered successfully');
  } catch (error) {
    console.error('❌ Error registering Mentor Notes API:', error);
  }

  app.use("/api", apiRouter);
}