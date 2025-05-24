import express, { type Express, Request, Response } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { requireAuth } from "./auth";
import { z } from "zod";
import { db, pool } from './db';
import { sql } from 'drizzle-orm';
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
  insertCommunityCommentInteractionSchema
} from "@shared/schema";
import aiRoutes from './routes/ai-routes';
import gameRoutes from './routes/game-routes';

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

  apiRouter.post("/courses", async (req: Request, res: Response) => {
    try {
      const courseData = insertCourseSchema.parse(req.body);
      const course = await storage.createCourse(courseData);
      res.status(201).json(course);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: error.errors });
      }
      res.status(500).json({ message: "Error creating course" });
    }
  });

  apiRouter.put("/courses/:id", async (req: Request, res: Response) => {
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

  apiRouter.delete("/courses/:id", async (req: Request, res: Response) => {
    try {
      const courseId = parseInt(req.params.id);
      const success = await storage.deleteCourse(courseId);
      
      if (!success) {
        return res.status(404).json({ message: "Course not found" });
      }
      
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ message: "Error deleting course" });
    }
  });

  // LESSON ROUTES
  apiRouter.get("/courses/:courseId/lessons", async (req: Request, res: Response) => {
    try {
      const courseId = parseInt(req.params.courseId);
      
      try {
        // Use raw SQL to get lessons with a more reliable approach
        const client = await pool.connect();
        
        try {
          // Check if the course exists first
          const courseCheck = await client.query(
            'SELECT id FROM courses WHERE id = $1',
            [courseId]
          );
          
          if (courseCheck.rows.length === 0) {
            client.release();
            return res.status(404).json({ message: "Course not found" });
          }
          
          // Get the lessons with a simple query that won't fail if icon is missing
          const lessonsQuery = `
            SELECT 
              id, course_id AS "courseId", title, content, "order",
              created_at AS "createdAt", updated_at AS "updatedAt"
            FROM lessons 
            WHERE course_id = $1
            ORDER BY "order"
          `;
          
          const result = await client.query(lessonsQuery, [courseId]);
          
          // Ensure each lesson has an icon field
          const processedLessons = result.rows.map(lesson => ({
            ...lesson,
            icon: 'BookOpen'
          }));
          
          client.release();
          return res.status(200).json(processedLessons);
        } catch (dbError) {
          client.release();
          console.error("Database error:", dbError);
          throw dbError; // Rethrow to be caught by outer catch
        }
      } catch (error) {
        console.error("Error accessing lessons:", error);
        
        // Last resort fallback - return at least one default lesson
        return res.status(200).json([
          {
            id: 0,
            courseId: courseId,
            title: "Introduction",
            content: JSON.stringify([
              { type: "text", content: "This course is being set up. Please check back soon." }
            ]),
            order: 1,
            icon: 'BookOpen',
            createdAt: new Date(),
            updatedAt: new Date()
          }
        ]);
      }
    } catch (error) {
      console.error("Error fetching lessons:", error);
      res.status(500).json({ message: "Error fetching lessons" });
    }
  });

  apiRouter.get("/lessons/:id", async (req: Request, res: Response) => {
    try {
      const lessonId = parseInt(req.params.id);
      const lesson = await storage.getLessonById(lessonId);
      
      if (!lesson) {
        return res.status(404).json({ message: "Lesson not found" });
      }
      
      res.status(200).json(lesson);
    } catch (error) {
      res.status(500).json({ message: "Error fetching lesson" });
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
      
      const post = await storage.getCommunityPostById(postId);
      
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
  
  // Explain content complexity with fun illustrations
  apiRouter.post("/ai/explain-complexity", async (req: Request, res: Response) => {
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
            simplifiedExplanation: 'This content appears to discuss some advanced concepts but breaks them down into understandable chunks. This is a simulated explanation since OpenAI API key is not configured.',
            keyPoints: [
              'The main concept is clearly defined',
              'Examples help illustrate the theory',
              'The structure follows a logical progression',
              'Visual aids would improve understanding'
            ],
            confidenceScore: 0.8,
            illustration: 'lightbulb'
          }
        });
      }

      // Import dynamically to avoid issues when API key is not set
      const complexityExplainer = await import('./ai-services/complexity-explainer');
      const result = await complexityExplainer.default.explainComplexity(content, contentType);
      return res.json(result);
    } catch (error) {
      console.error("Error in explain-complexity endpoint:", error);
      res.status(500).json({ error: 'Server error explaining content complexity' });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
