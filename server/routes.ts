import express, { type Express, Request, Response } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { isAuthenticated } from "./replitAuth-new";
import { z } from "zod";
import {
  insertUserSchema,
  insertCategorySchema,
  insertCourseSchema,
  insertLessonSchema,
  insertEnrollmentSchema,
  insertLessonProgressSchema
} from "@shared/schema";

export async function registerRoutes(app: Express): Promise<Server> {
  const apiRouter = express.Router();
  app.use("/api", apiRouter);

  // USER ROUTES
  
  // Auth user endpoint
  apiRouter.get("/auth/user", async (req: Request, res: Response) => {
    console.log("Auth user endpoint called");
    console.log("Is authenticated:", req.isAuthenticated());
    console.log("User in session:", req.user);
    
    if (!req.isAuthenticated()) {
      return res.status(401).json({ message: "Unauthorized" });
    }
    
    try {
      const userId = req.user?.claims?.sub;
      console.log("User ID from claims:", userId);
      
      if (!userId) {
        return res.status(401).json({ message: "Not authenticated" });
      }
      
      const user = await storage.getUser(userId);
      console.log("User from storage:", user);
      
      if (!user) {
        // If user doesn't exist in storage but is authenticated, create it
        if (req.user?.claims) {
          try {
            const newUser = await storage.upsertUser({
              id: req.user.claims.sub,
              email: req.user.claims.email,
              firstName: req.user.claims.first_name,
              lastName: req.user.claims.last_name,
              profileImageUrl: req.user.claims.profile_image_url,
            });
            console.log("Created new user:", newUser);
            return res.status(200).json(newUser);
          } catch (err) {
            console.error("Error creating user:", err);
            return res.status(500).json({ message: "Error creating user" });
          }
        }
        return res.status(404).json({ message: "User not found" });
      }
      
      // Return user info
      res.status(200).json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Error fetching user" });
    }
  });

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

  apiRouter.put("/users/:id", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const userId = req.params.id;
      const userData = req.body;
      
      // Verify that the authenticated user is updating their own profile
      const authenticatedUserId = req.user?.claims?.sub;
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
      const authorId = parseInt(req.params.authorId);
      const courses = await storage.getCoursesByAuthor(authorId);
      res.status(200).json(courses);
    } catch (error) {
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
      const lessons = await storage.getLessonsByCourse(courseId);
      res.status(200).json(lessons);
    } catch (error) {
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
      const userId = parseInt(req.params.userId);
      const enrollments = await storage.getEnrollmentsByUser(userId);
      res.status(200).json(enrollments);
    } catch (error) {
      res.status(500).json({ message: "Error fetching enrollments" });
    }
  });

  apiRouter.get("/users/:userId/courses/:courseId/enrollment", async (req: Request, res: Response) => {
    try {
      const userId = parseInt(req.params.userId);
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
      const userId = parseInt(req.params.userId);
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
        progressData.userId, 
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
        const user = await storage.getUser(updatedProgress.userId);
        if (user) {
          await storage.updateUserCurrency(user.id, 10); // Award 10 currency for completing a lesson
        }
      }
      
      res.status(200).json(updatedProgress);
    } catch (error) {
      res.status(500).json({ message: "Error updating lesson progress" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
