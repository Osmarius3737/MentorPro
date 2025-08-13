import express, { type Express, Request, Response } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { simpleDbStorage } from "./db-storage-simple";
import { requireAuth } from "./auth";
import { z } from "zod";
import Stripe from "stripe";
import {
  insertUserSchema,
  insertCategorySchema,
  insertCourseSchema,
  insertLessonSchema,
  insertEnrollmentSchema,
  insertLessonProgressSchema,
  insertCommunityPostSchema,
  insertCommunityCommentSchema,
  insertCommunityTagSchema,
  insertCommunityPostTagSchema,
  insertCommunityPostInteractionSchema,
  insertCommunityCommentInteractionSchema,
  insertPurchaseSchema
} from "@shared/schema";
import aiRoutes from './routes/ai-routes';
import gameRoutes from './routes/game-routes';
import enrollmentRoutes from './routes/enrollment-routes';
import { ObjectStorageService } from './objectStorage';

if (!process.env.STRIPE_SECRET_KEY) {
  throw new Error('Missing required Stripe secret: STRIPE_SECRET_KEY');
}
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY, {
  apiVersion: "2025-05-28.basil",
});

export async function registerRoutes(app: Express): Promise<Server> {
  const apiRouter = express.Router();
  app.use("/api", apiRouter);

  // USER ROUTES

  // Auth user endpoint (keeping for backward compatibility)
  apiRouter.get("/auth/user", async (req: Request, res: Response) => {
    console.log("Auth user endpoint called");
    console.log("Is authenticated:", req.isAuthenticated());

    if (!req.isAuthenticated() || !req.user) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    try {
      // The user object is already in the session
      return res.status(200).json(req.user);
    } catch (error) {
      console.error("Error in auth/user endpoint:", error);
      return res.status(500).json({ message: "Internal server error" });
    }
  });

  // Note: The /api/user endpoint is defined in auth.ts

  apiRouter.get("/users/:id", async (req: Request, res: Response) => {
    try {
      const userId = req.params.id;
      const user = await storage.getUser(userId);

      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      res.status(200).json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Error fetching user" });
    }
  });

  apiRouter.put("/users/:id", requireAuth, async (req: Request, res: Response) => {
    try {
      const userId = req.params.id;
      const userData = req.body;

      console.log("Profile update request:", { userId, userData, user: req.user });

      // Verify that the authenticated user is updating their own profile
      const authenticatedUserId = req.user?.id;
      if (userId !== authenticatedUserId) {
        return res.status(403).json({ message: "Not authorized to update this user" });
      }

      const updatedUser = await storage.updateUser(userId, userData);

      if (!updatedUser) {
        return res.status(404).json({ message: "User not found" });
      }

      res.status(200).json(updatedUser);
    } catch (error) {
      console.error("Error updating user:", error);
      res.status(500).json({ message: "Error updating user" });
    }
  });

  apiRouter.put("/users/:id", requireAuth, async (req: Request, res: Response) => {
    try {
      const userId = req.params.id;
      const userData = req.body;

      // Verify that the authenticated user is updating their own profile
      const authenticatedUserId = req.user?.id;
      if (userId !== authenticatedUserId) {
        return res.status(403).json({ message: "Not authorized to update this user" });
      }

      const updatedUser = await storage.updateUser(userId, userData);

      if (!updatedUser) {
        return res.status(404).json({ message: "User not found" });
      }

      res.status(200).json(updatedUser);
    } catch (error) {
      console.error("Error updating user:", error);
      res.status(500).json({ message: "Error updating user" });
    }
  });

  // CATEGORY ROUTES
  apiRouter.get("/categories", async (_req: Request, res: Response) => {
    try {
      const categories = await storage.getAllCategories();
      res.status(200).json(categories);
    } catch (error) {
      res.status(500).json({ message: "Error fetching categories" });
    }
  });

  apiRouter.get("/categories/:id", async (req: Request, res: Response) => {
    try {
      const categoryId = parseInt(req.params.id);
      const category = await storage.getCategoryById(categoryId);

      if (!category) {
        return res.status(404).json({ message: "Category not found" });
      }

      res.status(200).json(category);
    } catch (error) {
      res.status(500).json({ message: "Error fetching category" });
    }
  });

  apiRouter.post("/categories", async (req: Request, res: Response) => {
    try {
      const categoryData = insertCategorySchema.parse(req.body);
      const category = await storage.createCategory(categoryData);
      res.status(201).json(category);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: error.errors });
      }
      res.status(500).json({ message: "Error creating category" });
    }
  });

  // COURSE ROUTES
  apiRouter.get("/courses", async (req: Request, res: Response) => {
    try {
      const published = req.query.published === "true" ? true : 
                        req.query.published === "false" ? false : 
                        undefined;

      const courses = await storage.getAllCourses(published);
      res.status(200).json(courses);
    } catch (error) {
      res.status(500).json({ message: "Error fetching courses" });
    }
  });

  apiRouter.get("/courses/category/:categoryId", async (req: Request, res: Response) => {
    try {
      const categoryId = parseInt(req.params.categoryId);
      const published = req.query.published === "true" ? true : 
                        req.query.published === "false" ? false : 
                        undefined;

      const courses = await storage.getCoursesByCategory(categoryId, published);
      res.status(200).json(courses);
    } catch (error) {
      res.status(500).json({ message: "Error fetching courses by category" });
    }
  });

  apiRouter.get("/courses/author/:authorId", async (req: Request, res: Response) => {
    try {
      const authorId = req.params.authorId;
      console.log("Fetching courses for author:", authorId);
      const courses = await storage.getCoursesByAuthor(authorId);
      console.log("Found courses:", courses.length);
      res.status(200).json(courses);
    } catch (error) {
      console.error("Error fetching courses by author:", error);
      res.status(500).json({ message: "Error fetching courses by author" });
    }
  });

  apiRouter.get("/courses/:id", async (req: Request, res: Response) => {
    try {
      const courseId = parseInt(req.params.id);
      const course = await storage.getCourseById(courseId);

      if (!course) {
        return res.status(404).json({ message: "Course not found" });
      }

      res.status(200).json(course);
    } catch (error) {
      res.status(500).json({ message: "Error fetching course" });
    }
  });

  apiRouter.post("/courses", requireAuth, async (req: Request, res: Response) => {
    try {
      console.log('Course creation request body:', req.body);
      console.log('User:', req.user);

      // Validate required fields
      if (!req.body.title || !req.body.description || !req.body.categoryId) {
        return res.status(400).json({
          message: "Missing required fields",
          details: "Title, description, and categoryId are required"
        });
      }

      // Ensure user is authenticated
      if (!req.user || !req.user.id) {
        return res.status(401).json({
          message: "User not authenticated",
          details: "User session is invalid"
        });
      }

      const courseData = insertCourseSchema.parse({
        ...req.body,
        authorId: req.user.id // Ensure authorId is set from authenticated user
      });
      console.log('Parsed course data:', courseData);

      const course = await storage.createCourse(courseData);
      console.log('Course created successfully:', course);

      res.status(201).json(course);
    } catch (error) {
      console.error('Course creation error:', error);

      if (error instanceof z.ZodError) {
        console.error('Validation errors:', error.errors);
        return res.status(400).json({ 
          message: "Validation failed", 
          errors: error.errors,
          details: "Please check your input data"
        });
      }

      // Handle database connection errors
      if (error instanceof Error) {
        if (error.message.includes('Database is currently unavailable') || 
            error.message.includes('Database connection failed') ||
            error.message.includes('endpoint is disabled')) {
          return res.status(503).json({
            message: "Database temporarily unavailable",
            details: error.message
          });
        }
        if (error.message.includes('ENOTFOUND') || error.message.includes('connect')) {
          return res.status(503).json({
            message: "Database connection error",
            details: "Please try again in a few moments. The database may be sleeping."
          });
        }
        if (error.message.includes('Control plane request failed')) {
          return res.status(503).json({
            message: "Database service unavailable",
            details: "The database service is temporarily unavailable. Please try again."
          });
        }
      }

      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      res.status(500).json({ 
        message: "Error creating course",
        details: errorMessage 
      });
    }
  });

  apiRouter.put("/courses/:id", requireAuth, async (req: Request, res: Response) => {
    try {
      const courseId = parseInt(req.params.id);
      const courseData = req.body;
      const updatedCourse = await storage.updateCourse(courseId, courseData);

      if (!updatedCourse) {
        return res.status(404).json({ message: "Course not found" });
      }

      res.status(200).json(updatedCourse);
    } catch (error) {
      res.status(500).json({ message: "Error updating course" });
    }
  });

  // Course publishing endpoint
  apiRouter.patch("/courses/:id/publish", requireAuth, async (req: Request, res: Response) => {
    try {
      const courseId = parseInt(req.params.id);
      
      console.log("🔄 PUBLISH REQUEST:", { courseId, userId: req.user?.id });
      
      if (isNaN(courseId)) {
        return res.status(400).json({ message: "Invalid course ID" });
      }

      // Check if the course exists and user is the author using working database connection
      const course = await simpleDbStorage.getCourseById(courseId);
      console.log("📚 COURSE FOUND:", { courseId, published: course?.published, authorId: course?.authorId });
      
      if (!course) {
        return res.status(404).json({ message: "Course not found" });
      }

      if (course.authorId !== req.user?.id) {
        return res.status(403).json({ message: "Only the course author can publish/unpublish" });
      }

      const newPublishedStatus = !course.published;
      console.log("🔄 UPDATING COURSE:", { courseId, from: course.published, to: newPublishedStatus });

      // Toggle published status using working database connection
      const updatedCourse = await simpleDbStorage.updateCourse(courseId, { 
        published: newPublishedStatus 
      });

      console.log("✅ COURSE UPDATED:", { courseId, updatedCourse: !!updatedCourse, published: updatedCourse?.published });

      if (!updatedCourse) {
        return res.status(500).json({ message: "Failed to update course" });
      }

      res.status(200).json({ 
        success: true, 
        published: updatedCourse.published,
        message: updatedCourse.published ? "Course published successfully" : "Course unpublished successfully"
      });
    } catch (error) {
      console.error("Course publish error:", error);
      res.status(500).json({ 
        message: "Error updating course publish status",
        details: error instanceof Error ? error.message : String(error)
      });
    }
  });

  // Course sharing endpoint
  apiRouter.post("/courses/:id/share", requireAuth, async (req: Request, res: Response) => {
    try {
      const courseId = parseInt(req.params.id);
      
      if (isNaN(courseId)) {
        return res.status(400).json({ message: "Invalid course ID" });
      }

      const course = await storage.getCourseById(courseId);
      if (!course) {
        return res.status(404).json({ message: "Course not found" });
      }

      if (course.authorId !== req.user?.id) {
        return res.status(403).json({ message: "Only the course author can share" });
      }

      // Generate shareable URL
      const shareUrl = `${req.protocol}://${req.get('host')}/courses/${courseId}`;
      
      res.status(200).json({ 
        success: true, 
        shareUrl,
        message: "Share URL generated successfully"
      });
    } catch (error) {
      console.error("Course share error:", error);
      res.status(500).json({ 
        message: "Error generating share URL",
        details: error instanceof Error ? error.message : String(error)
      });
    }
  });

  // Course duplication endpoint
  apiRouter.post("/courses/:id/duplicate", requireAuth, async (req: Request, res: Response) => {
    try {
      const courseId = parseInt(req.params.id);
      
      if (isNaN(courseId)) {
        return res.status(400).json({ message: "Invalid course ID" });
      }

      const originalCourse = await storage.getCourseById(courseId);
      if (!originalCourse) {
        return res.status(404).json({ message: "Course not found" });
      }

      if (originalCourse.authorId !== req.user?.id) {
        return res.status(403).json({ message: "Only the course author can duplicate" });
      }

      // Create duplicate course
      const duplicateCourseData = {
        title: `${originalCourse.title} (Copy)`,
        description: originalCourse.description,
        categoryId: originalCourse.categoryId,
        authorId: req.user.id,
        price: originalCourse.price,
        estimatedTime: originalCourse.estimatedTime,
        thumbnail: originalCourse.thumbnail,
        published: false, // Always start unpublished
        hashtags: originalCourse.hashtags,
        lessonTheme: originalCourse.lessonTheme
      };

      const duplicatedCourse = await storage.createCourse(duplicateCourseData);
      
      // Also duplicate all lessons
      const originalLessons = await storage.getLessonsByCourse(courseId);
      for (const lesson of originalLessons) {
        await storage.createLesson({
          courseId: duplicatedCourse.id,
          title: lesson.title,
          content: lesson.content,
          order: lesson.order
        });
      }

      res.status(201).json({ 
        success: true, 
        course: duplicatedCourse,
        message: "Course duplicated successfully"
      });
    } catch (error) {
      console.error("Course duplicate error:", error);
      res.status(500).json({ 
        message: "Error duplicating course",
        details: error instanceof Error ? error.message : String(error)
      });
    }
  });

  apiRouter.delete("/courses/:id", requireAuth, async (req: Request, res: Response) => {
    try {
      const courseId = parseInt(req.params.id);

      // First, check if the course exists
      const course = await storage.getCourseById(courseId);
      if (!course) {
        return res.status(404).json({ message: "Course not found" });
      }

      // Check if user is the author
      if (course.authorId !== req.user?.id) {
        return res.status(403).json({ message: "Only the course author can delete" });
      }

      // If course exists, proceed with deletion
      const success = await storage.deleteCourse(courseId);

      res.status(204).send();
    } catch (error) {
      console.error("Course deletion error:", error);
      res.status(500).json({ 
        message: "Error deleting course", 
        details: error instanceof Error ? error.message : String(error)
      });
    }
  });

  // LESSON ROUTES
  apiRouter.get("/courses/:courseId/lessons", async (req: Request, res: Response) => {
    try {
      const courseId = parseInt(req.params.courseId);
      
      if (isNaN(courseId)) {
        return res.status(400).json({ message: "Invalid course ID" });
      }

      // First check if course exists
      const course = await storage.getCourseById(courseId);
      if (!course) {
        return res.status(404).json({ message: "Course not found" });
      }

      const lessons = await storage.getLessonsByCourse(courseId);
      res.status(200).json(lessons || []);
    } catch (error) {
      console.error("Error fetching lessons for course:", courseId, error);
      res.status(500).json({ message: "Error fetching lessons" });
    }
  });

  apiRouter.get("/lessons/:id", async (req: Request, res: Response) => {
    try {
      const lessonId = parseInt(req.params.id);

      if (isNaN(lessonId)) {
        return res.status(400).json({ message: "Invalid lesson ID" });
      }

      const lesson = await storage.getLessonById(lessonId);

      if (!lesson) {
        return res.status(404).json({ message: "Lesson not found" });
      }

      res.status(200).json(lesson);
    } catch (error) {
      console.error("Error fetching lesson:", error);
      res.status(500).json({ message: "Error fetching lesson", details: error instanceof Error ? error.message : String(error) });
    }
  });

  apiRouter.post("/lessons", async (req: Request, res: Response) => {
    try {
      const lessonData = insertLessonSchema.parse(req.body);
      const lesson = await storage.createLesson(lessonData);
      res.status(201).json(lesson);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: error.errors });
      }
      res.status(500).json({ message: "Error creating lesson" });
    }
  });

  apiRouter.put("/lessons/:id", async (req: Request, res: Response) => {
    try {
      const lessonId = parseInt(req.params.id);
      const lessonData = req.body;
      const updatedLesson = await storage.updateLesson(lessonId, lessonData);

      if (!updatedLesson) {
        return res.status(404).json({ message: "Lesson not found" });
      }

      res.status(200).json(updatedLesson);
    } catch (error) {
      res.status(500).json({ message: "Error updating lesson" });
    }
  });

  apiRouter.delete("/lessons/:id", async (req: Request, res: Response) => {
    try {
      const lessonId = parseInt(req.params.id);
      const success = await storage.deleteLesson(lessonId);

      if (!success) {
        return res.status(404).json({ message: "Lesson not found" });
      }

      res.status(204).send();
    } catch (error) {
      res.status(500).json({ message: "Error deleting lesson" });
    }
  });

  // ENROLLMENT ROUTES
  apiRouter.get("/users/:userId/enrollments", async (req: Request, res: Response) => {
    try {
      const userId = req.params.userId;
      const enrollments = await storage.getEnrollmentsByUser(userId);
      res.status(200).json(enrollments);
    } catch (error) {
      res.status(500).json({ message: "Error fetching enrollments" });
    }
  });

  apiRouter.get("/users/:userId/courses/:courseId/enrollment", async (req: Request, res: Response) => {
    try {
      const userId = req.params.userId;
      const courseId = parseInt(req.params.courseId);
      const enrollment = await storage.getEnrollmentByCourseAndUser(courseId, userId);

      if (!enrollment) {
        return res.status(404).json({ message: "Enrollment not found" });
      }

      res.status(200).json(enrollment);
    } catch (error) {
      res.status(500).json({ message: "Error fetching enrollment" });
    }
  });

  apiRouter.post("/enrollments", async (req: Request, res: Response) => {
    try {
      const enrollmentData = insertEnrollmentSchema.parse(req.body);

      // Check if user already enrolled
      const existingEnrollment = await storage.getEnrollmentByCourseAndUser(
        enrollmentData.courseId, 
        enrollmentData.userId
      );

      if (existingEnrollment) {
        return res.status(400).json({ message: "User already enrolled in this course" });
      }

      // Check if course exists and get price
      const course = await storage.getCourseById(enrollmentData.courseId);
      if (!course) {
        return res.status(404).json({ message: "Course not found" });
      }

      // Check if user has enough currency
      const user = await storage.getUser(enrollmentData.userId);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      if (user.currency < course.price) {
        return res.status(400).json({ message: "Insufficient currency" });
      }

      // Deduct currency from user if course is not free
      if (course.price > 0) {
        await storage.updateUserCurrency(user.id, -course.price);
      }

      // Create enrollment
      const enrollment = await storage.createEnrollment(enrollmentData);
      res.status(201).json(enrollment);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: error.errors });
      }
      res.status(500).json({ message: "Error creating enrollment" });
    }
  });

  apiRouter.put("/enrollments/:id/progress", async (req: Request, res: Response) => {
    try {
      const enrollmentId = parseInt(req.params.id);
      const { progress } = req.body;

      if (typeof progress !== 'number' || progress < 0 || progress > 100) {
        return res.status(400).json({ message: "Progress must be a number between 0 and 100" });
      }

      const updatedEnrollment = await storage.updateEnrollmentProgress(enrollmentId, progress);

      if (!updatedEnrollment) {
        return res.status(404).json({ message: "Enrollment not found" });
      }

      res.status(200).json(updatedEnrollment);
    } catch (error) {
      res.status(500).json({ message: "Error updating enrollment progress" });
    }
  });

  apiRouter.put("/enrollments/:id/complete", async (req: Request, res: Response) => {
    try {
      const enrollmentId = parseInt(req.params.id);
      const updatedEnrollment = await storage.completeEnrollment(enrollmentId);

      if (!updatedEnrollment) {
        return res.status(404).json({ message: "Enrollment not found" });
      }

      // Award currency to user for completing course
      const user = await storage.getUser(updatedEnrollment.userId);
      if (user) {
        await storage.updateUserCurrency(user.id, 100); // Award 100 currency for completion
      }

      res.status(200).json(updatedEnrollment);
    } catch (error) {
      res.status(500).json({ message: "Error completing enrollment" });
    }
  });

  // LESSON PROGRESS ROUTES
  apiRouter.get("/users/:userId/lessons/:lessonId/progress", async (req: Request, res: Response) => {
    try {
      const userId = req.params.userId;
      const lessonId = parseInt(req.params.lessonId);
      const progress = await storage.getLessonProgressByUser(userId, lessonId);

      if (!progress) {
        return res.status(404).json({ message: "Lesson progress not found" });
      }

      res.status(200).json(progress);
    } catch (error) {
      res.status(500).json({ message: "Error fetching lesson progress" });
    }
  });

  apiRouter.post("/lesson-progress", async (req: Request, res: Response) => {
    try {
      const progressData = insertLessonProgressSchema.parse(req.body);

      // Check if progress already exists
      const existingProgress = await storage.getLessonProgressByUser(
        progressData.userId as string, 
        progressData.lessonId
      );

      if (existingProgress) {
        return res.status(400).json({ message: "Progress already recorded for this lesson" });
      }

      const progress = await storage.createLessonProgress(progressData);
      res.status(201).json(progress);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: error.errors });
      }
      res.status(500).json({ message: "Error creating lesson progress" });
    }
  });

  apiRouter.put("/lesson-progress/:id", async (req: Request, res: Response) => {
    try {
      const progressId = parseInt(req.params.id);
      const { completed, rating } = req.body;

      if (typeof completed !== 'boolean') {
        return res.status(400).json({ message: "Completed status is required" });
      }

      if (rating !== undefined && (typeof rating !== 'number' || rating < 1 || rating > 5)) {
        return res.status(400).json({ message: "Rating must be a number between 1 and 5" });
      }

      const updatedProgress = await storage.updateLessonProgress(progressId, completed, rating);

      if (!updatedProgress) {
        return res.status(404).json({ message: "Lesson progress not found" });
      }

      // Award currency when completing a lesson
      if (completed && !updatedProgress.completed) {
        const userId = updatedProgress.userId;
        const user = await storage.getUser(userId);
        if (user) {
          await storage.updateUserCurrency(userId, 10); // Award 10 currency for completing a lesson
        }
      }

      res.status(200).json(updatedProgress);
    } catch (error) {
      res.status(500).json({ message: "Error updating lesson progress" });
    }
  });

  // COMMUNITY POST ROUTES

  // Get all community posts with optional pagination
  apiRouter.get("/community/posts", async (req: Request, res: Response) => {
    try {
      const limit = req.query.limit ? parseInt(req.query.limit as string) : undefined;
      const offset = req.query.offset ? parseInt(req.query.offset as string) : undefined;

      const posts = await storage.getAllCommunityPosts(limit, offset);
      res.status(200).json(posts);
    } catch (error) {
      console.error("Error fetching community posts:", error);
      res.status(500).json({ message: "Error fetching community posts" });
    }
  });

  // Get posts by category
  apiRouter.get("/community/posts/category/:categoryId", async (req: Request, res: Response) => {
    try {
      const categoryId = parseInt(req.params.categoryId);
      const limit = req.query.limit ? parseInt(req.query.limit as string) : undefined;
      const offset = req.query.offset ? parseInt(req.query.offset as string) : undefined;

      const posts = await storage.getCommunityPostsByCategory(categoryId, limit, offset);
      res.status(200).json(posts);
    } catch (error) {
      console.error("Error fetching posts by category:", error);
      res.status(500).json({ message: "Error fetching posts by category" });
    }
  });

  // Get posts by course
  apiRouter.get("/community/posts/course/:courseId", async (req: Request, res: Response) => {
    try {
      const courseId = parseInt(req.params.courseId);
      const limit = req.query.limit ? parseInt(req.query.limit as string) : undefined;
      const offset = req.query.offset ? parseInt(req.query.offset as string) : undefined;

      const posts = await storage.getCommunityPostsByCourse(courseId, limit, offset);
      res.status(200).json(posts);
    } catch (error) {
      console.error("Error fetching posts by course:", error);
      res.status(500).json({ message: "Error fetching posts by course" });
    }
  });

  // Get posts by user
  apiRouter.get("/community/posts/user/:userId", async (req: Request, res: Response) => {
    try {
      const userId = req.params.userId;
      const limit = req.query.limit ? parseInt(req.query.limit as string) : undefined;
      const offset = req.query.offset ? parseInt(req.query.offset as string) : undefined;

      const posts = await storage.getCommunityPostsByUser(userId, limit, offset);
      res.status(200).json(posts);
    } catch (error) {
      console.error("Error fetching posts by user:", error);
      res.status(500).json({ message: "Error fetching posts by user" });
    }
  });

  // Get a specific post by ID
  apiRouter.get("/community/posts/:id", async (req: Request, res: Response) => {
    try {
      const postId = parseInt(req.params.id);
      const post = await storage.getCommunityPostById(postId);

      if (!post) {
        return res.status(404).json({ message: "Post not found" });
      }

      // Increment view count
      await storage.incrementPostViews(postId);

      // Get tags for this post
      const tags = await storage.getTagsByPost(postId);

      // Get comments for this post
      const comments = await storage.getCommentsByPost(postId);

      res.status(200).json({
        ...post,
        tags,
        comments
      });
    } catch (error) {
      console.error("Error fetching post:", error);
      res.status(500).json({ message: "Error fetching post" });
    }
  });

  // Create a new post
  apiRouter.post("/community/posts", requireAuth, async (req: Request, res: Response) => {
    try {
      const postData = insertCommunityPostSchema.parse(req.body);
      const post = await storage.createCommunityPost(postData);

      // Handle tags if provided
      if (req.body.tags && Array.isArray(req.body.tags)) {
        for (const tagName of req.body.tags) {
          // Find or create the tag
          let tag = (await storage.getAllTags()).find(t => t.name.toLowerCase() === tagName.toLowerCase());

          if (!tag) {
            tag = await storage.createTag({ name: tagName });
          }

          // Add tag to post
          await storage.addTagToPost(post.id, tag.id);
        }
      }

      // Award currency for creating a post
      await storage.updateUserCurrency(postData.userId, 5);

      res.status(201).json(post);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: error.errors });
      }
      console.error("Error creating post:", error);
      res.status(500).json({ message: "Error creating post" });
    }
  });

  // Update a post
  apiRouter.put("/community/posts/:id", requireAuth, async (req: Request, res: Response) => {
    try {
      const postId = parseInt(req.params.id);
      const post = await storage.getCommunityPostById(postId);

      if (!post) {
        return res.status(404).json({ message: "Post not found" });
      }

      // Check if user is the author
      if (req.user?.id !== post.userId) {
        return res.status(403).json({ message: "Not authorized to update this post" });
      }

      const updatedPost = await storage.updateCommunityPost(postId, req.body);
      res.status(200).json(updatedPost);
    } catch (error) {
      console.error("Error updating post:", error);
      res.status(500).json({ message: "Error updating post" });
    }
  });

  // Delete a post
  apiRouter.delete("/community/posts/:id", requireAuth, async (req: Request, res: Response) => {
    try {
      const postId = parseInt(req.params.id);
      const post = await storage.getCommunityPostById(postId);

      if (!post) {
        return res.status(404).json({ message: "Post not found" });
      }

      // Check if user is the author or an admin
      if (req.user?.id !== post.userId && req.user?.role !== 'admin') {
        return res.status(403).json({ message: "Not authorized to delete this post" });
      }

      await storage.deleteCommunityPost(postId);
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting post:", error);
      res.status(500).json({ message: "Error deleting post" });
    }
  });

  // COMMENT ROUTES

  // Create a new comment
  apiRouter.post("/community/comments", requireAuth, async (req: Request, res: Response) => {
    try {
      const commentData = insertCommunityCommentSchema.parse(req.body);
      const comment = await storage.createComment(commentData);

      // Award currency for commenting
      await storage.updateUserCurrency(commentData.userId, 2);

      res.status(201).json(comment);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: error.errors });
      }
      console.error("Error creating comment:", error);
      res.status(500).json({ message: "Error creating comment" });
    }
  });

  // Update a comment
  apiRouter.put("/community/comments/:id", requireAuth, async (req: Request, res: Response) => {
    try {
      const commentId = parseInt(req.params.id);
      const comment = await storage.getCommentById(commentId);

      if (!comment) {
        return res.status(404).json({ message: "Comment not found" });
      }

      // Check if user is the author
      if (req.user?.id !== comment.userId) {
        return res.status(403).json({ message: "Not authorized to update this comment" });
      }

      const updatedComment = await storage.updateComment(commentId, req.body);
      res.status(200).json(updatedComment);
    } catch (error) {
      console.error("Error updating comment:", error);
      res.status(500).json({ message: "Error updating comment" });
    }
  });

  // Delete a comment
  apiRouter.delete("/community/comments/:id", requireAuth, async (req: Request, res: Response) => {
    try {
      const commentId = parseInt(req.params.id);
      const comment = await storage.getCommentById(commentId);

      if (!comment) {
        return res.status(404).json({ message: "Comment not found" });
      }

      // Check if user is the author or an admin
      if (req.user?.id !== comment.userId && req.user?.role !== 'admin') {
        return res.status(403).json({ message: "Not authorized to delete this comment" });
      }

      await storage.deleteComment(commentId);
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting comment:", error);
      res.status(500).json({ message: "Error deleting comment" });
    }
  });

  // Mark comment as accepted answer
  apiRouter.put("/community/comments/:id/accept", requireAuth, async (req: Request, res: Response) => {
    try {
      const commentId = parseInt(req.params.id);
      const comment = await storage.getCommentById(commentId);

      if (!comment) {
        return res.status(404).json({ message: "Comment not found" });
      }

      // Get the post to check if user is the author
      const post = await storage.getCommunityPostById(comment.postId);

      if (!post) {
        return res.status(404).json({ message: "Post not found" });
      }

      // Only post author or admin can mark a comment as accepted
      if (req.user?.id !== post.userId && req.user?.role !== 'admin') {
        return res.status(403).json({ message: "Not authorized to accept this answer" });
      }

      const updatedComment = await storage.markCommentAsAccepted(commentId);

      // Award currency to comment author for accepted answer
      await storage.updateUserCurrency(comment.userId, 10);

      res.status(200).json(updatedComment);
    } catch (error) {
      console.error("Error accepting comment:", error);
      res.status(500).json({ message: "Error accepting comment" });
    }
  });

  // TAG ROUTES

  // Get all tags
  apiRouter.get("/community/tags", async (_req: Request, res: Response) => {
    try {
      const tags = await storage.getAllTags();
      res.status(200).json(tags);
    } catch (error) {
      console.error("Error fetching tags:", error);
      res.status(500).json({ message: "Error fetching tags" });
    }
  });

  // Create a new tag (admin only)
  apiRouter.post("/community/tags", requireAuth, async (req: Request, res: Response) => {
    try {
      // Only admins can create official tags
      if (req.user?.role !== 'admin') {
        return res.status(403).json({ message: "Only administrators can create tags" });
      }

      const tagData = insertCommunityTagSchema.parse(req.body);
      const tag = await storage.createTag(tagData);
      res.status(201).json(tag);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: error.errors });
      }
      console.error("Error creating tag:", error);
      res.status(500).json({ message: "Error creating tag" });
    }
  });

  // Add tag to post
  apiRouter.post("/community/posts/:postId/tags/:tagId", requireAuth, async (req: Request, res: Response) => {
    try {
      const postId = parseInt(req.params.postId);
      const tagId = parseInt(req.params.tagId);

      const post = await storage.getCommunityPostById(postId);

      if (!post) {
        return res.status(404).json({ message: "Post not found" });
      }

      // Only post author can add tags
      if (req.user?.id !== post.userId) {
        return res.status(403).json({ message: "Not authorized to add tags to this post" });
      }

      const postTag = await storage.addTagToPost(postId, tagId);
      res.status(201).json(postTag);
    } catch (error) {
      console.error("Error adding tag to post:", error);
      res.status(500).json({ message: "Error adding tag to post" });
    }
  });

  // Remove tag from post
  apiRouter.delete("/community/posts/:postId/tags/:tagId", requireAuth, async (req: Request, res: Response) => {
    try {
      const postId = parseInt(req.params.postId);
      const tagId = parseInt(req.params.tagId);

      const post =await storage.getCommunityPostById(postId);

      if (!post) {
        return res.status(404).json({ message: "Post not found" });
      }

      // Only post author or admin can remove tags
      if (req.user?.id !== post.userId && req.user?.role !== 'admin') {
        return res.status(403).json({ message: "Not authorized to remove tags from this post" });
      }

      await storage.removeTagFromPost(postId, tagId);
      res.status(204).send();
    } catch (error) {
      console.error("Error removing tag from post:", error);
      res.status(500).json({ message: "Error removing tag from post" });
    }
  });

  // INTERACTION ROUTES

  // Add post interaction (upvote, bookmark, etc.)
  apiRouter.post("/community/posts/:postId/interactions", requireAuth, async (req: Request, res: Response) => {
    try {
      const postId = parseInt(req.params.postId);
      const userId = req.user?.id as string;
      const { type } = req.body;

      if (!type || typeof type !== 'string') {
        return res.status(400).json({ message: "Interaction type is required" });
      }

      // Check if interaction already exists
      const existingInteractions = await storage.getPostInteractions(postId, type);
      const hasInteraction = existingInteractions.some(interaction => interaction.userId === userId);

      if (hasInteraction) {
        return res.status(400).json({ message: `You have already ${type}d this post` });
      }

      const interaction = await storage.addPostInteraction({
        userId,
        postId,
        type
      });

      // If upvoting, award currency to post author
      if (type === 'upvote') {
        const post = await storage.getCommunityPostById(postId);
        if (post && post.userId !== userId) {
          await storage.updateUserCurrency(post.userId, 1);
        }
      }

      res.status(201).json(interaction);
    } catch (error) {
      console.error("Error adding post interaction:", error);
      res.status(500).json({ message: "Error adding post interaction" });
    }
  });

  // Remove post interaction
  apiRouter.delete("/community/posts/:postId/interactions/:type", requireAuth, async (req: Request, res: Response) => {
    try {
      const postId = parseInt(req.params.postId);
      const userId = req.user?.id as string;
      const { type } = req.params;

      await storage.removePostInteraction(userId, postId, type);
      res.status(204).send();
    } catch (error) {
      console.error("Error removing post interaction:", error);
      res.status(500).json({ message: "Error removing post interaction" });
    }
  });

  // Add comment interaction (upvote)
  apiRouter.post("/community/comments/:commentId/interactions", requireAuth, async (req: Request, res: Response) => {
    try {
      const commentId = parseInt(req.params.commentId);
      const userId = req.user?.id as string;
      const { type } = req.body;

      if (!type || typeof type !== 'string') {
        return res.status(400).json({ message: "Interaction type is required" });
      }

      const interaction = await storage.addCommentInteraction({
        userId,
        commentId,
        type
      });

      // If upvoting, award currency to comment author
      if (type === 'upvote') {
        const comment = await storage.getCommentById(commentId);
        if (comment && comment.userId !== userId) {
          await storage.updateUserCurrency(comment.userId, 1);
        }
      }

      res.status(201).json(interaction);
    } catch (error) {
      console.error("Error adding comment interaction:", error);
      res.status(500).json({ message: "Error adding comment interaction" });
    }
  });

  // Remove comment interaction
  apiRouter.delete("/community/comments/:commentId/interactions/:type", requireAuth, async (req: Request, res: Response) => {
    try {
      const commentId = parseInt(req.params.commentId);
      const userId = req.user?.id as string;
      const { type } = req.params;

      await storage.removeCommentInteraction(userId, commentId, type);
      res.status(204).send();
    } catch (error) {
      console.error("Error removing comment interaction:", error);
      res.status(500).json({ message: "Error removing comment interaction" });
    }
  });

  // AI TOOLS ROUTES

  // Register AI routes
  apiRouter.use('/ai', aiRoutes);

  // Register Educational Games routes
  apiRouter.use('/games', gameRoutes);

  // Register Enrollment routes
  apiRouter.use('/enrollments', enrollmentRoutes);

  // DATABASE HEALTH CHECK
  apiRouter.get("/health/database", async (_req: Request, res: Response) => {
    try {
      // Simple query to test database connection
      await storage.getAllCategories();
      res.status(200).json({ status: "healthy", message: "Database connection successful" });
    } catch (error) {
      console.error("Database health check failed:", error);
      res.status(503).json({ 
        status: "unhealthy", 
        message: "Database connection failed",
        details: error instanceof Error ? error.message : String(error)
      });
    }
  });

  // GLOBAL SEARCH ROUTES

  // Global search endpoint
  apiRouter.get("/search", async (req: Request, res: Response) => {
    try {
      const query = req.query.q as string;

      if (!query || query.trim().length < 2) {
        return res.status(400).json({ 
          error: "Search query must be at least 2 characters long",
          results: []
        });
      }

      const searchTerm = query.trim().toLowerCase();
      const isHashtagSearch = searchTerm.startsWith('#');
      const cleanQuery = isHashtagSearch ? searchTerm.slice(1) : searchTerm;

      // Search courses
      const courses = await storage.searchCourses(cleanQuery, isHashtagSearch);

      // Search lessons  
      const lessons = await storage.searchLessons(cleanQuery, isHashtagSearch);

      // Format results
      const courseResults = courses.map(course => ({
        id: course.id,
        title: course.title,
        description: course.description,
        type: 'course' as const,
        hashtags: course.hashtags || [],
        matchedHashtags: course.hashtags?.filter(tag => 
          tag.toLowerCase().includes(cleanQuery)
        ) || [],
        authorName: course.authorName,
        thumbnail: course.thumbnail,
        rating: course.rating,
        enrollmentCount: course.enrollmentCount,
      }));

      const lessonResults = lessons.map(lesson => ({
        id: lesson.id,
        title: lesson.title,
        description: lesson.description,
        type: 'lesson' as const,
        hashtags: lesson.hashtags || [],
        matchedHashtags: lesson.hashtags?.filter(tag => 
          tag.toLowerCase().includes(cleanQuery)
        ) || [],
        courseId: lesson.courseId,
        courseName: lesson.courseName,
      }));

      const allResults = [...courseResults, ...lessonResults];

      // Sort by relevance (exact matches first, then partial matches)
      allResults.sort((a, b) => {
        const aExactMatch = a.title.toLowerCase() === cleanQuery || 
                           a.hashtags.some(tag => tag.toLowerCase() === cleanQuery);
        const bExactMatch = b.title.toLowerCase() === cleanQuery || 
                           b.hashtags.some(tag => tag.toLowerCase() === cleanQuery);

        if (aExactMatch && !bExactMatch) return -1;
        if (!aExactMatch && bExactMatch) return 1;

        // Secondary sort by type (courses first)
        if (a.type === 'course' && b.type === 'lesson') return -1;
        if (a.type === 'lesson' && b.type === 'course') return 1;

        return 0;
      });

      res.status(200).json({
        success: true,
        query: query,
        results: allResults.slice(0, 50), // Limit to 50 results
        total: allResults.length
      });

    } catch (error) {
      console.error("Search error:", error);
      res.status(500).json({ 
        error: "An error occurred while searching. Please try again.",
        results: []
      });
    }
  });

  // Get popular hashtags
  apiRouter.get("/search/popular-hashtags", async (_req: Request, res: Response) => {
    try {
      const hashtags = await storage.getPopularHashtags();
      res.status(200).json(hashtags);
    } catch (error) {
      console.error("Error fetching popular hashtags:", error);
      res.status(500).json({ error: "Failed to fetch popular hashtags" });
    }
  });

  // Analyze content difficulty
  apiRouter.post("/ai/analyze-difficulty", async (req: Request, res: Response) => {
    try {
      const { content, contentType = 'mixed' } = req.body;

      if (!content) {
        return res.status(400).json({ error: 'Content is required' });
      }

      // Simple validation - if OpenAI key is not set
      if (!process.env.OPENAI_API_KEY) {
        return res.status(500).json({ 
          error: 'OpenAI API key is not configured',
          simulatedResponse: {
            difficulty: 'intermediate',
            confidenceScore: 0.75,
            analysis: 'This is simulated analysis since OpenAI API key is not configured. In a real scenario, this would analyze the actual content complexity, readability, and technical terms used.',
            recommendations: [
              'Consider adding more concrete examples to illustrate concepts',
              'Break down complex paragraphs into smaller, more digestible sections',
              'Add a glossary for technical terms to help beginners'
            ]
          }
        });
      }

      // Import dynamically to avoid issues when API key is not set
      const { analyzeContentDifficulty } = await import('./ai');
      return analyzeContentDifficulty(req, res);
    } catch (error) {
      console.error("Error in analyze-difficulty endpoint:", error);
      res.status(500).json({ error: 'Server error analyzing content difficulty' });
    }
  });

  // Video CI prompt generation with Style Anchor support
  apiRouter.post("/ai/generate-ci-video-prompts", async (req: Request, res: Response) => {
    try {
      const { 
        projectTitle, 
        targetLanguage, 
        nativeLanguage,
        difficultyLevel,
        theme,
        learningObjectives,
        videoStyle,
        styleAnchor,
        characterConsistency,
        cinematicStyle,
        colorPalette,
        scenes 
      } = req.body;

      if (!projectTitle || !scenes || scenes.length === 0) {
        return res.status(400).json({ error: 'Project title and scenes are required' });
      }

      if (!process.env.OPENAI_API_KEY) {
        return res.status(500).json({ 
          error: 'OpenAI API key is not configured',
          simulatedResponse: {
            prompts: scenes.map((scene: any, index: number) => 
              `Scene ${index + 1}: ${scene.dialogue} - ${videoStyle} style`
            )
          }
        });
      }

      // Build comprehensive style anchor prompt
      let masterStylePrompt = '';
      
      if (styleAnchor) {
        masterStylePrompt += `STYLE ANCHOR (apply to ALL scenes): ${styleAnchor}. `;
      }
      
      if (characterConsistency) {
        masterStylePrompt += `CHARACTER CONSISTENCY: ${characterConsistency} appears in every scene. `;
      }
      
      if (cinematicStyle) {
        masterStylePrompt += `CAMERA STYLE: ${cinematicStyle}. `;
      }
      
      if (colorPalette) {
        masterStylePrompt += `COLOR PALETTE: ${colorPalette}. `;
      }

      // Generate enhanced prompts for each scene
      const { generateContent } = await import('./ai-content');
      const prompts = [];
      const visualContexts = [];

      for (let i = 0; i < scenes.length; i++) {
        const scene = scenes[i];
        const scenePrompt = `
Scene ${i + 1} of ${scenes.length} — Language Learning Video
Project: ${projectTitle}
Target Language: ${targetLanguage}
CEFR Level: ${difficultyLevel}
Theme: ${theme}

DIALOGUE: "${scene.dialogue}"
MOOD: ${scene.mood}
CAMERA: ${scene.camera}
DURATION: ${scene.duration}s
VISUAL CONTEXT: ${scene.visualContext}

${masterStylePrompt}

CRITICAL INSTRUCTIONS:
1. This is scene ${i + 1} of a continuous ${scenes.length}-scene video
2. Use the EXACT same style anchor settings as all other scenes
3. Maintain visual continuity with previous scenes
4. Include the consistent character in the same clothing/appearance
5. Keep the same lighting, color palette, and camera style
6. Create a 5-second comprehensible input scene in ${targetLanguage}
7. Make it educational and appropriate for ${difficultyLevel} level

Generate a detailed Luma Labs video prompt for this scene that maintains perfect visual consistency with the other scenes.
`;

        try {
          const mockReq = { 
            body: { 
              prompt: scenePrompt, 
              contentType: 'text',
              options: { 
                length: 'medium',
                style: 'cinematic',
                complexity: difficultyLevel.toLowerCase()
              }
            } 
          };
          
          const mockRes = {
            json: (data: any) => data,
            status: (code: number) => ({ json: (data: any) => data })
          };
          
          const response = await generateContent(mockReq as any, mockRes as any);
          prompts.push((response as any)?.content || scenePrompt);
          visualContexts.push(scene.visualContext);
        } catch (error) {
          console.error('Error generating scene prompt:', error);
          prompts.push(scenePrompt);
          visualContexts.push(scene.visualContext);
        }
      }

      res.json({
        success: true,
        prompts,
        visualContexts,
        styleAnchor: masterStylePrompt,
        metadata: {
          projectTitle,
          totalScenes: scenes.length,
          targetLanguage,
          difficultyLevel
        }
      });

    } catch (error) {
      console.error("Error in generate-ci-video-prompts endpoint:", error);
      res.status(500).json({ error: 'Server error generating video prompts' });
    }
  });

  // Adjust content difficulty
  apiRouter.post("/ai/adjust-difficulty", async (req: Request, res: Response) => {
    try {
      const { content, currentDifficulty, targetDifficulty, contentType = 'mixed' } = req.body;

      if (!content) {
        return res.status(400).json({ error: 'Content is required' });
      }
      if (!currentDifficulty) {
        return res.status(400).json({ error: 'Current difficulty is required' });
      }
      if (!targetDifficulty) {
        return res.status(400).json({ error: 'Target difficulty is required' });
      }

      // Simple validation - if OpenAI key is not set
      if (!process.env.OPENAI_API_KEY) {
        return res.status(500).json({ 
          error: 'OpenAI API key is not configured',
          simulatedResponse: {
            adjustedContent: content,
            changesSummary: 'This is a simulated response since OpenAI API key is not configured. In a real scenario, the content would be adjusted based on the target difficulty level.'
          }
        });
      }

      // Import dynamically to avoid issues when API key is not set
      const { adjustContentDifficulty } = await import('./ai');
      return adjustContentDifficulty(req, res);
    } catch (error) {
      console.error("Error in adjust-difficulty endpoint:", error);
      res.status(500).json({ error: 'Server error adjusting content difficulty' });
    }
  });

  // Database status endpoint
  apiRouter.get("/database/status", async (req: Request, res: Response) => {
    try {
      console.log('Checking database status...');
      const start = Date.now();

      // Simple test query
      await storage.getAllCategories();
      const responseTime = Date.now() - start;

      res.status(200).json({
        status: 'connected',
        message: 'Database is online and responsive',
        responseTime: `${responseTime}ms`,
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      console.error('Database status check failed:', error);
      res.status(503).json({
        status: 'disconnected',
        message: 'Database is not responding',
        error: error instanceof Error ? error.message : String(error),
        timestamp: new Date().toISOString()
      });
    }
  });

  // Add the missing user endpoint here, before the enrollments endpoint
  apiRouter.get('/users/:userId', async (req: Request, res: Response) => {
    try {
      const userId = req.params.userId;
      // For now, return a simple user object
      // In a real app, you'd fetch from database
      const user = {
        id: userId,
        displayName: userId === '123456' ? 'Course Creator' : 'User',
        avatar: null
      };

      res.json(user);
    } catch (error) {
      console.error('Error fetching user:', error);
      res.status(500).json({ message: 'Internal server error' });
    }
  });

  apiRouter.get('/users/:userId/enrollments', requireAuth, async (req: Request, res: Response) => {
    try {
      const userId = req.params.userId;

      // Verify user can only access their own enrollments or is admin
      if (req.user?.id !== userId && req.user?.role !== 'admin') {
        return res.status(403).json({ message: 'Access denied' });
      }

      const enrollments = await storage.getEnrollmentsByUser(userId);
      res.status(200).json(enrollments);
    } catch (error) {
      console.error('Error fetching user enrollments:', error);
      res.status(500).json({ message: 'Internal server error' });
    }
  });

  // PAYMENT ROUTES

  // Create payment intent for credit packages and course purchases
  apiRouter.post("/create-payment-intent", requireAuth, async (req: Request, res: Response) => {
    try {
      const { courseId, amount, metadata } = req.body;
      
      // Handle credit package purchases
      if (amount && metadata) {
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
        console.log('Client secret length:', paymentIntent.client_secret?.length);
        return res.json({ clientSecret: paymentIntent.client_secret });
      }
      
      // Handle course purchases (legacy)
      if (!courseId) {
        return res.status(400).json({ message: "Course ID or payment amount is required" });
      }

      // Get course details
      const course = await storage.getCourseById(courseId);
      if (!course) {
        return res.status(404).json({ message: "Course not found" });
      }

      // Check if user already purchased this course
      const existingPurchase = await storage.getUserPurchase(req.user!.id, courseId);
      if (existingPurchase) {
        return res.status(400).json({ message: "Course already purchased" });
      }

      // Create payment intent
      const paymentIntent = await stripe.paymentIntents.create({
        amount: course.price * 100, // Convert to cents
        currency: "usd",
        metadata: {
          courseId: courseId.toString(),
          userId: req.user!.id,
          courseTitle: course.title
        }
      });

      res.json({ clientSecret: paymentIntent.client_secret });
    } catch (error: any) {
      console.error("Error creating payment intent:", error);
      res.status(500).json({ message: "Error creating payment intent: " + error.message });
    }
  });

  // Confirm payment and record purchase
  apiRouter.post("/confirm-payment", requireAuth, async (req: Request, res: Response) => {
    try {
      const { paymentIntentId } = req.body;
      
      if (!paymentIntentId) {
        return res.status(400).json({ message: "Payment intent ID is required" });
      }

      // Retrieve payment intent from Stripe
      const paymentIntent = await stripe.paymentIntents.retrieve(paymentIntentId);
      
      if (paymentIntent.status !== 'succeeded') {
        return res.status(400).json({ message: "Payment not successful" });
      }

      const courseId = parseInt(paymentIntent.metadata.courseId);
      const userId = paymentIntent.metadata.userId;

      // Verify user matches
      if (userId !== req.user!.id) {
        return res.status(403).json({ message: "Unauthorized" });
      }

      // Record purchase
      const purchase = await storage.createPurchase({
        userId,
        courseId,
        stripePaymentIntentId: paymentIntentId,
        amount: paymentIntent.amount,
        currency: paymentIntent.currency,
        status: "succeeded"
      });

      // Automatically enroll user in the course
      await storage.createEnrollment({
        userId,
        courseId
      });

      res.json({ success: true, purchase });
    } catch (error: any) {
      console.error("Error confirming payment:", error);
      res.status(500).json({ message: "Error confirming payment: " + error.message });
    }
  });

  // Get user's purchases
  apiRouter.get("/purchases", requireAuth, async (req: Request, res: Response) => {
    try {
      const purchases = await storage.getUserPurchases(req.user!.id);
      res.json(purchases);
    } catch (error: any) {
      console.error("Error fetching purchases:", error);
      res.status(500).json({ message: "Error fetching purchases" });
    }
  });

  // Check if user has purchased a specific course
  apiRouter.get("/purchases/course/:courseId", requireAuth, async (req: Request, res: Response) => {
    try {
      const courseId = parseInt(req.params.courseId);
      const purchase = await storage.getUserPurchase(req.user!.id, courseId);
      res.json({ purchased: !!purchase, purchase });
    } catch (error: any) {
      console.error("Error checking purchase:", error);
      res.status(500).json({ message: "Error checking purchase" });
    }
  });

  // OBJECT STORAGE ROUTES FOR PROFILE PICTURES

  // Get upload URL for profile pictures
  apiRouter.post("/objects/upload", requireAuth, async (req: Request, res: Response) => {
    try {
      const objectStorageService = new ObjectStorageService();
      const uploadURL = await objectStorageService.getObjectEntityUploadURL();
      res.json({ uploadURL });
    } catch (error) {
      console.error("Error getting upload URL:", error);
      res.status(500).json({ error: "Failed to get upload URL" });
    }
  });

  // Serve uploaded objects (profile pictures, etc.)
  apiRouter.get("/objects/:objectPath(*)", async (req: Request, res: Response) => {
    try {
      const objectStorageService = new ObjectStorageService();
      const objectFile = await objectStorageService.getObjectEntityFile(req.path);
      objectStorageService.downloadObject(objectFile, res);
    } catch (error) {
      console.error("Error serving object:", error);
      if (error instanceof Error && error.message === "Object not found") {
        return res.sendStatus(404);
      }
      return res.sendStatus(500);
    }
  });

  // Also serve objects without /api prefix for frontend images
  app.get("/objects/:objectPath(*)", async (req: Request, res: Response) => {
    try {
      const { ObjectStorageService, ObjectNotFoundError } = await import('./objectStorage');
      const objectStorageService = new ObjectStorageService();
      const objectFile = await objectStorageService.getObjectEntityFile(req.path);
      await objectStorageService.downloadObject(objectFile, res);
    } catch (error) {
      console.error("Error serving object:", error);
      if (error instanceof Error && (error.message === "Object not found" || error.constructor.name === "ObjectNotFoundError")) {
        return res.sendStatus(404);
      }
      return res.sendStatus(500);
    }
  });

  // Update profile avatar after upload
  apiRouter.put("/profile/avatar", requireAuth, async (req: Request, res: Response) => {
    try {
      const { avatarUrl } = req.body;
      const userId = req.user!.id;
      
      // Normalize the avatar URL to use our object storage endpoint
      const objectStorageService = new ObjectStorageService();
      const normalizedPath = objectStorageService.normalizeObjectEntityPath(avatarUrl);
      
      // Update user's avatar in database
      await storage.updateUser(userId, { avatar: normalizedPath });
      
      res.json({ success: true, avatarPath: normalizedPath });
    } catch (error) {
      console.error("Error updating avatar:", error);
      res.status(500).json({ error: "Failed to update avatar" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}