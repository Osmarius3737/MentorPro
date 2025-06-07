import express, { Express, Request, Response } from "express";
import { simpleDbStorage } from './db-storage-simple';
import { insertCourseSchema, insertLessonSchema } from '@shared/schema-simple';
import { generateContent } from './ai-content';
import { handleChatMessage, getChatPersonalities, getChatHistory } from './chat-companion';

export async function registerSimpleRoutes(app: Express) {
  const apiRouter = express.Router();
  app.use('/api', apiRouter);

  // Categories routes
  apiRouter.get("/categories", async (req: Request, res: Response) => {
    try {
      const categories = await simpleDbStorage.getAllCategories();
      res.json(categories);
    } catch (error) {
      console.error('Error fetching categories:', error);
      res.status(500).json({ message: "Error fetching categories" });
    }
  });

  apiRouter.get("/categories/:id", async (req: Request, res: Response) => {
    try {
      const id = parseInt(req.params.id);
      const category = await simpleDbStorage.getCategoryById(id);
      if (!category) {
        return res.status(404).json({ message: "Category not found" });
      }
      res.json(category);
    } catch (error) {
      console.error('Error fetching category:', error);
      res.status(500).json({ message: "Error fetching category" });
    }
  });

  // Courses routes
  apiRouter.get("/courses", async (req: Request, res: Response) => {
    try {
      const courses = await simpleDbStorage.getAllCourses();
      res.json(courses);
    } catch (error) {
      console.error('Error fetching courses:', error);
      res.status(500).json({ message: "Error fetching courses" });
    }
  });

  apiRouter.get("/courses/:id", async (req: Request, res: Response) => {
    try {
      const id = parseInt(req.params.id);
      const course = await simpleDbStorage.getCourseById(id);
      if (!course) {
        return res.status(404).json({ message: "Course not found" });
      }
      res.json(course);
    } catch (error) {
      console.error('Error fetching course:', error);
      res.status(500).json({ message: "Error fetching course" });
    }
  });

  apiRouter.get("/courses/author/:authorId", async (req: Request, res: Response) => {
    try {
      const authorId = req.params.authorId;
      const courses = await simpleDbStorage.getCoursesByAuthor(authorId);
      res.json(courses);
    } catch (error) {
      console.error('Error fetching courses by author:', error);
      res.status(500).json({ message: "Error fetching courses" });
    }
  });

  apiRouter.post("/courses", async (req: Request, res: Response) => {
    try {
      console.log('Course creation request body:', req.body);
      
      // Validate the request body
      const validatedData = insertCourseSchema.parse({
        title: req.body.title,
        description: req.body.description,
        categoryId: parseInt(req.body.categoryId),
        authorId: req.body.authorId || 'demo-user-1', // Default author for testing
        published: Boolean(req.body.published),
        lessonTheme: req.body.lessonTheme || 'standard'
      });

      console.log('Validated course data:', validatedData);

      const newCourse = await simpleDbStorage.createCourse(validatedData);
      res.status(201).json(newCourse);
    } catch (error) {
      console.error('Course creation error:', error);
      res.status(500).json({ message: "Failed to create course" });
    }
  });

  apiRouter.put("/courses/:id", async (req: Request, res: Response) => {
    try {
      const id = parseInt(req.params.id);
      const updatedCourse = await simpleDbStorage.updateCourse(id, req.body);
      if (!updatedCourse) {
        return res.status(404).json({ message: "Course not found" });
      }
      res.json(updatedCourse);
    } catch (error) {
      console.error('Error updating course:', error);
      res.status(500).json({ message: "Error updating course" });
    }
  });

  apiRouter.delete("/courses/:id", async (req: Request, res: Response) => {
    try {
      const id = parseInt(req.params.id);
      const success = await simpleDbStorage.deleteCourse(id);
      if (!success) {
        return res.status(404).json({ message: "Course not found" });
      }
      res.json({ message: "Course deleted successfully" });
    } catch (error) {
      console.error('Error deleting course:', error);
      res.status(500).json({ message: "Error deleting course" });
    }
  });

  // Lessons routes
  apiRouter.get("/courses/:courseId/lessons", async (req: Request, res: Response) => {
    try {
      const courseId = parseInt(req.params.courseId);
      const lessons = await simpleDbStorage.getLessonsByCourse(courseId);
      res.json(lessons);
    } catch (error) {
      console.error('Error fetching lessons:', error);
      res.status(500).json({ message: "Error fetching lessons" });
    }
  });

  apiRouter.get("/lessons/:id", async (req: Request, res: Response) => {
    try {
      const id = parseInt(req.params.id);
      const lesson = await simpleDbStorage.getLessonById(id);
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
      console.log('Lesson creation request received:', req.body);
      
      // Validate the request body
      const validatedData = insertLessonSchema.parse({
        title: req.body.title,
        courseId: parseInt(req.body.courseId),
        content: req.body.content || { blocks: [] },
        lessonOrder: parseInt(req.body.lessonOrder) || 0,
      });

      console.log('Validated lesson data:', validatedData);
      
      const newLesson = await simpleDbStorage.createLesson(validatedData);
      console.log('Created lesson successfully:', newLesson);
      
      res.status(201).json(newLesson);
    } catch (error) {
      console.error('Error creating lesson:', error);
      
      if (error.name === 'ZodError') {
        return res.status(400).json({ 
          message: "Validation failed", 
          errors: error.errors 
        });
      }
      
      res.status(500).json({ 
        message: "Failed to create lesson",
        error: error.message 
      });
    }
  });

  apiRouter.put("/lessons/:id", async (req: Request, res: Response) => {
    try {
      const id = parseInt(req.params.id);
      const updatedLesson = await simpleDbStorage.updateLesson(id, req.body);
      if (!updatedLesson) {
        return res.status(404).json({ message: "Lesson not found" });
      }
      res.json(updatedLesson);
    } catch (error) {
      console.error('Error updating lesson:', error);
      res.status(500).json({ message: "Error updating lesson" });
    }
  });

  apiRouter.delete("/lessons/:id", async (req: Request, res: Response) => {
    try {
      const id = parseInt(req.params.id);
      const success = await simpleDbStorage.deleteLesson(id);
      if (!success) {
        return res.status(404).json({ message: "Lesson not found" });
      }
      res.json({ message: "Lesson deleted successfully" });
    } catch (error) {
      console.error('Error deleting lesson:', error);
      res.status(500).json({ message: "Error deleting lesson" });
    }
  });

  // User routes (basic authentication)
  apiRouter.get("/auth/user", async (req: Request, res: Response) => {
    res.status(401).json({ message: "Not authenticated" });
  });

  // AI Content Generation routes
  apiRouter.post("/ai/generate-content", async (req: Request, res: Response) => {
    try {
      await generateContent(req, res);
    } catch (error) {
      console.error('AI content generation error:', error);
      res.status(500).json({ 
        error: 'Failed to generate content', 
        message: error.message 
      });
    }
  });

  // Chat Companion API routes
  apiRouter.post("/chat/message", async (req: Request, res: Response) => {
    try {
      const { openaiService } = await import("./openai-service");
      const { message, context } = req.body;
      
      if (!message) {
        return res.status(400).json({ error: 'Message is required' });
      }

      const response = await openaiService.generateChatResponse(message, context || {}, context?.personalityType);
      res.json({ response });
    } catch (error) {
      console.error('Chat message error:', error);
      res.status(500).json({ 
        error: 'Failed to process chat message', 
        message: 'Unable to generate response. Please try again.'
      });
    }
  });

  apiRouter.get("/chat/personalities", async (req: Request, res: Response) => {
    try {
      const { openaiService } = await import("./openai-service");
      const personalities = openaiService.getPersonalities();
      res.json({ personalities });
    } catch (error) {
      console.error('Get personalities error:', error);
      res.status(500).json({ 
        error: 'Failed to get personalities', 
        message: 'Unable to load chat personalities.'
      });
    }
  });

  apiRouter.get("/chat/suggestions", async (req: Request, res: Response) => {
    try {
      const { openaiService } = await import("./openai-service");
      const { courseId, lessonId } = req.query;
      
      const context = {
        courseId: courseId ? parseInt(courseId as string) : undefined,
        lessonId: lessonId ? parseInt(lessonId as string) : undefined
      };
      
      const suggestions = await openaiService.generateContentSuggestions(context);
      res.json({ suggestions });
    } catch (error) {
      console.error('Get suggestions error:', error);
      res.status(500).json({ 
        error: 'Failed to get suggestions', 
        message: 'Unable to load suggestions.'
      });
    }
  });

  // Health check
  apiRouter.get("/health", (req: Request, res: Response) => {
    res.json({ status: "OK", timestamp: new Date().toISOString() });
  });

  console.log('Simple API routes registered');
}