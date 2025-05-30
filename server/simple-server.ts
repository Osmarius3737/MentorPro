import express, { type Request, Response, NextFunction } from "express";
import { simpleDbStorage } from "./db-storage-simple";
import { insertCourseSchema, insertLessonSchema } from "../shared/schema-simple";

const app = express();
app.use(express.json());
app.use(express.urlencoded({ extended: false }));

// API Routes
const apiRouter = express.Router();

// Categories
apiRouter.get("/categories", async (req: Request, res: Response) => {
  try {
    const categories = await simpleDbStorage.getAllCategories();
    res.json(categories);
  } catch (error) {
    console.error("Error fetching categories:", error);
    res.status(500).json({ message: "Internal server error" });
  }
});

// Courses
apiRouter.get("/courses", async (req: Request, res: Response) => {
  try {
    const courses = await simpleDbStorage.getAllCourses();
    res.json(courses);
  } catch (error) {
    console.error("Error fetching courses:", error);
    res.status(500).json({ message: "Internal server error" });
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
    console.error("Error fetching course:", error);
    res.status(500).json({ message: "Internal server error" });
  }
});

apiRouter.post("/courses", async (req: Request, res: Response) => {
  try {
    console.log("Creating course with data:", req.body);
    
    const validationResult = insertCourseSchema.safeParse(req.body);
    if (!validationResult.success) {
      console.error("Validation error:", validationResult.error);
      return res.status(400).json({ 
        message: "Invalid course data", 
        errors: validationResult.error.errors 
      });
    }

    const courseData = {
      ...validationResult.data,
      authorId: req.body.authorId || 'demo-user-1'
    };

    const course = await simpleDbStorage.createCourse(courseData);
    console.log("Course created successfully:", course);
    res.status(201).json(course);
  } catch (error) {
    console.error("Error creating course:", error);
    res.status(500).json({ message: "Internal server error" });
  }
});

// Lessons
apiRouter.get("/courses/:courseId/lessons", async (req: Request, res: Response) => {
  try {
    const courseId = parseInt(req.params.courseId);
    const lessons = await simpleDbStorage.getLessonsByCourse(courseId);
    res.json(lessons);
  } catch (error) {
    console.error("Error fetching lessons:", error);
    res.status(500).json({ message: "Internal server error" });
  }
});

apiRouter.post("/lessons", async (req: Request, res: Response) => {
  try {
    console.log("Creating lesson with data:", req.body);
    
    const validationResult = insertLessonSchema.safeParse(req.body);
    if (!validationResult.success) {
      console.error("Validation error:", validationResult.error);
      return res.status(400).json({ 
        message: "Invalid lesson data", 
        errors: validationResult.error.errors 
      });
    }

    const lesson = await simpleDbStorage.createLesson(validationResult.data);
    console.log("Lesson created successfully:", lesson);
    res.status(201).json(lesson);
  } catch (error) {
    console.error("Error creating lesson:", error);
    res.status(500).json({ message: "Internal server error" });
  }
});

// Health check
apiRouter.get("/health", (req: Request, res: Response) => {
  res.json({ status: "ok", message: "API is working" });
});

app.use("/api", apiRouter);

// Serve static files in production
app.use(express.static("dist"));

// Catch all handler for SPA
app.get("*", (req, res) => {
  res.sendFile("index.html", { root: "dist" });
});

// Error handling
app.use((err: any, _req: Request, res: Response, _next: NextFunction) => {
  const status = err.status || err.statusCode || 500;
  const message = err.message || "Internal Server Error";
  console.error("Server error:", err);
  res.status(status).json({ message });
});

// Start server
const port = 5000;
app.listen(port, "0.0.0.0", () => {
  console.log(`Server running on port ${port}`);
  console.log("API endpoints available:");
  console.log("- GET /api/categories");
  console.log("- GET /api/courses");
  console.log("- POST /api/courses");
  console.log("- GET /api/courses/:courseId/lessons");
  console.log("- POST /api/lessons");
});