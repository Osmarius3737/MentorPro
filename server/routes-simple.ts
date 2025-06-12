import { Express, Request, Response, Router } from "express";
import OpenAI from "openai";
import multer from "multer";
import { z } from "zod";
import { createInsertSchema } from "drizzle-zod";
import * as schema from "../shared/schema";
import { simpleDbStorage } from "./db-storage-simple";
import { handleAdvancedGeneration } from "./ai-generator";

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
  apiRouter.post("/ai/generate-advanced", handleAdvancedGeneration);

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

  // ===== MENTOR NOTE SYSTEM API ROUTES =====

  // Get all notebooks for user
  apiRouter.get("/notebooks", async (req: Request, res: Response) => {
    try {
      const userId = req.user?.id || '123456'; // Demo user for now
      const notebooks = await storage.getNotebooksByUser(userId);
      res.json(notebooks);
    } catch (error) {
      console.error('Error fetching notebooks:', error);
      res.status(500).json({ message: "Error fetching notebooks" });
    }
  });

  // Get specific notebook with sections and pages
  apiRouter.get("/notebooks/:id", async (req: Request, res: Response) => {
    try {
      const notebookId = parseInt(req.params.id);
      const notebook = await storage.getNotebookById(notebookId);
      if (!notebook) {
        return res.status(404).json({ message: "Notebook not found" });
      }
      res.json(notebook);
    } catch (error) {
      console.error('Error fetching notebook:', error);
      res.status(500).json({ message: "Error fetching notebook" });
    }
  });

  // Create new notebook
  apiRouter.post("/notebooks", async (req: Request, res: Response) => {
    try {
      const userId = req.user?.id || '123456';
      const notebookData = { ...req.body, userId };
      const notebook = await storage.createNotebook(notebookData);
      res.json({ success: true, notebook });
    } catch (error) {
      console.error('Error creating notebook:', error);
      res.status(500).json({ message: "Error creating notebook" });
    }
  });

  // Create new section in notebook
  apiRouter.post("/notebooks/:id/sections", async (req: Request, res: Response) => {
    try {
      const notebookId = parseInt(req.params.id);
      const sectionData = { ...req.body, notebookId };
      const section = await storage.createNotebookSection(sectionData);
      res.json({ success: true, section });
    } catch (error) {
      console.error('Error creating section:', error);
      res.status(500).json({ message: "Error creating section" });
    }
  });

  // Create new page in section
  apiRouter.post("/sections/:id/pages", async (req: Request, res: Response) => {
    try {
      const sectionId = parseInt(req.params.id);
      const pageData = { ...req.body, sectionId };
      const page = await storage.createNotePage(pageData);
      res.json({ success: true, page });
    } catch (error) {
      console.error('Error creating page:', error);
      res.status(500).json({ message: "Error creating page" });
    }
  });

  // Get specific page with content
  apiRouter.get("/pages/:id", async (req: Request, res: Response) => {
    try {
      const pageId = parseInt(req.params.id);
      const page = await storage.getNotePageById(pageId);
      if (!page) {
        return res.status(404).json({ message: "Page not found" });
      }
      res.json(page);
    } catch (error) {
      console.error('Error fetching page:', error);
      res.status(500).json({ message: "Error fetching page" });
    }
  });

  // Update page content
  apiRouter.put("/pages/:id", async (req: Request, res: Response) => {
    try {
      const pageId = parseInt(req.params.id);
      const updateData = req.body;
      const page = await storage.updateNotePage(pageId, updateData);
      res.json({ success: true, page });
    } catch (error) {
      console.error('Error updating page:', error);
      res.status(500).json({ message: "Error updating page" });
    }
  });

  // Get learning reflections for notebook
  apiRouter.get("/notebooks/:id/reflections", async (req: Request, res: Response) => {
    try {
      const notebookId = parseInt(req.params.id);
      const reflections = await storage.getLearningReflections(notebookId);
      res.json(reflections);
    } catch (error) {
      console.error('Error fetching reflections:', error);
      res.status(500).json({ message: "Error fetching reflections" });
    }
  });

  // Create learning reflection
  apiRouter.post("/notebooks/:id/reflections", async (req: Request, res: Response) => {
    try {
      const notebookId = parseInt(req.params.id);
      const reflectionData = { ...req.body, notebookId };
      const reflection = await storage.createLearningReflection(reflectionData);
      res.json({ success: true, reflection });
    } catch (error) {
      console.error('Error creating reflection:', error);
      res.status(500).json({ message: "Error creating reflection" });
    }
  });

  app.use("/api", apiRouter);
}