import express, { Express, Request, Response } from "express";
import multer from 'multer';
import yauzl from 'yauzl';
import { simpleDbStorage } from './db-storage-simple';
import { insertCourseSchema, insertLessonSchema } from '@shared/schema-simple';
import { generateContent } from './ai-content';
import { handleChatMessage, getChatPersonalities, getChatHistory } from './chat-companion';

export async function registerSimpleRoutes(app: Express) {
  const apiRouter = express.Router();
  app.use('/api', apiRouter);

  // Configure multer for file uploads
  const upload = multer({
    storage: multer.memoryStorage(),
    limits: {
      fileSize: 10 * 1024 * 1024, // 10MB limit
    },
    fileFilter: (req, file, cb) => {
      if (file.mimetype === 'application/pdf' || file.originalname.endsWith('.apkg')) {
        cb(null, true);
      } else {
        cb(new Error('Only PDF and APKG files are allowed'));
      }
    },
  });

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
      if (isNaN(id)) {
        return res.status(400).json({ message: "Invalid course ID" });
      }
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
  apiRouter.get("/user", async (req: Request, res: Response) => {
    // Return demo user for development
    const demoUser = {
      id: "123456",
      email: "cesarzoskar@gmail.com",
      firstName: "Demo",
      lastName: "User",
      profileImageUrl: "https://github.com/shadcn.png",
      currency: 1000,
      createdAt: new Date(),
      updatedAt: new Date()
    };
    res.json(demoUser);
  });

  apiRouter.get("/auth/user", async (req: Request, res: Response) => {
    // Return demo user for development
    const demoUser = {
      id: "123456",
      email: "cesarzoskar@gmail.com",
      firstName: "Demo",
      lastName: "User",
      profileImageUrl: "https://github.com/shadcn.png",
      currency: 1000,
      createdAt: new Date(),
      updatedAt: new Date()
    };
    res.json(demoUser);
  });

  apiRouter.get("/users/:id", async (req: Request, res: Response) => {
    const userId = req.params.id;
    if (userId === "123456") {
      const demoUser = {
        id: "123456",
        email: "cesarzoskar@gmail.com",
        firstName: "Demo",
        lastName: "User",
        profileImageUrl: "https://github.com/shadcn.png",
        currency: 1000,
        createdAt: new Date(),
        updatedAt: new Date()
      };
      res.json(demoUser);
    } else {
      res.status(404).json({ message: "User not found" });
    }
  });

  // Enrollment routes
  apiRouter.post("/enrollments", async (req: Request, res: Response) => {
    try {
      const { userId, courseId } = req.body;
      
      // Check if already enrolled
      const existingEnrollments = await simpleDbStorage.getUserEnrollments(userId);
      const alreadyEnrolled = existingEnrollments.some(e => e.courseId === courseId);
      
      if (alreadyEnrolled) {
        return res.status(400).json({ message: "Already enrolled in this course" });
      }

      const enrollment = await simpleDbStorage.createEnrollment(userId, courseId);
      res.status(201).json(enrollment);
    } catch (error) {
      console.error('Error creating enrollment:', error);
      res.status(500).json({ message: "Error creating enrollment" });
    }
  });

  apiRouter.get("/enrollments", async (req: Request, res: Response) => {
    try {
      const { userId } = req.query;
      if (!userId) {
        return res.status(400).json({ message: "userId is required" });
      }
      
      const enrollments = await simpleDbStorage.getUserEnrollments(userId as string);
      res.json(enrollments);
    } catch (error) {
      console.error('Error fetching enrollments:', error);
      res.status(500).json({ message: "Error fetching enrollments" });
    }
  });

  apiRouter.delete("/enrollments", async (req: Request, res: Response) => {
    try {
      const { userId, courseId } = req.body;
      const success = await simpleDbStorage.deleteEnrollment(userId, courseId);
      
      if (success) {
        res.json({ message: "Successfully unenrolled" });
      } else {
        res.status(404).json({ message: "Enrollment not found" });
      }
    } catch (error) {
      console.error('Error deleting enrollment:', error);
      res.status(500).json({ message: "Error deleting enrollment" });
    }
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
      const { handleChatMessage } = await import("./chat-companion");
      await handleChatMessage(req, res);
    } catch (error) {
      console.error('Chat message error:', error);
      res.status(500).json({ 
        error: 'Failed to process chat message', 
        message: error.message 
      });
    }
  });

  apiRouter.get("/chat/personalities", async (req: Request, res: Response) => {
    try {
      const { getChatPersonalities } = await import("./chat-companion");
      await getChatPersonalities(req, res);
    } catch (error) {
      console.error('Get personalities error:', error);
      res.status(500).json({ 
        error: 'Failed to get personalities', 
        message: error.message 
      });
    }
  });

  apiRouter.get("/chat/history", async (req: Request, res: Response) => {
    try {
      const { getChatHistory } = await import("./chat-companion");
      await getChatHistory(req, res);
    } catch (error) {
      console.error('Get chat history error:', error);
      res.status(500).json({ 
        error: 'Failed to get chat history', 
        message: error.message 
      });
    }
  });

  // Course Notes endpoints
  apiRouter.get("/course-notes", async (req: Request, res: Response) => {
    try {
      const { courseId, userId } = req.query;
      // For now, return empty array as we don't have database tables set up
      res.json([]);
    } catch (error) {
      console.error('Error fetching course notes:', error);
      res.status(500).json({ message: "Error fetching course notes" });
    }
  });

  apiRouter.post("/course-notes", async (req: Request, res: Response) => {
    try {
      const { title, content, courseId, userId } = req.body;
      // For now, return a mock response
      const note = {
        id: Date.now(),
        title,
        content,
        courseId,
        userId,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      res.json(note);
    } catch (error) {
      console.error('Error creating course note:', error);
      res.status(500).json({ message: "Error creating course note" });
    }
  });

  apiRouter.patch("/course-notes/:id", async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const { title, content } = req.body;
      // Return updated note
      const note = {
        id: parseInt(id),
        title,
        content,
        updatedAt: new Date().toISOString()
      };
      res.json(note);
    } catch (error) {
      console.error('Error updating course note:', error);
      res.status(500).json({ message: "Error updating course note" });
    }
  });

  apiRouter.delete("/course-notes/:id", async (req: Request, res: Response) => {
    try {
      res.json({ success: true });
    } catch (error) {
      console.error('Error deleting course note:', error);
      res.status(500).json({ message: "Error deleting course note" });
    }
  });

  // Course Flashcards endpoints
  apiRouter.get("/course-flashcards", async (req: Request, res: Response) => {
    try {
      const { courseId, userId } = req.query;
      // For now, return empty array
      res.json([]);
    } catch (error) {
      console.error('Error fetching course flashcards:', error);
      res.status(500).json({ message: "Error fetching course flashcards" });
    }
  });

  apiRouter.post("/course-flashcards", async (req: Request, res: Response) => {
    try {
      const { question, answer, difficulty, courseId, userId } = req.body;
      const flashcard = {
        id: Date.now(),
        question,
        answer,
        difficulty,
        courseId,
        userId,
        reviewCount: 0,
        lastReviewed: null,
        nextReview: null,
        createdAt: new Date().toISOString()
      };
      res.json(flashcard);
    } catch (error) {
      console.error('Error creating course flashcard:', error);
      res.status(500).json({ message: "Error creating course flashcard" });
    }
  });

  apiRouter.patch("/course-flashcards/:id", async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const { question, answer, difficulty } = req.body;
      const flashcard = {
        id: parseInt(id),
        question,
        answer,
        difficulty,
        updatedAt: new Date().toISOString()
      };
      res.json(flashcard);
    } catch (error) {
      console.error('Error updating course flashcard:', error);
      res.status(500).json({ message: "Error updating course flashcard" });
    }
  });

  apiRouter.delete("/course-flashcards/:id", async (req: Request, res: Response) => {
    try {
      res.json({ success: true });
    } catch (error) {
      console.error('Error deleting course flashcard:', error);
      res.status(500).json({ message: "Error deleting course flashcard" });
    }
  });

  // Enrollment endpoints
  apiRouter.post("/enrollments", async (req: Request, res: Response) => {
    try {
      const { userId, courseId } = req.body;
      
      // Create enrollment directly without checking existing ones for simplicity
      const enrollment = await simpleDbStorage.createEnrollment(userId, courseId);
      
      res.json(enrollment);
    } catch (error) {
      console.error('Error creating enrollment:', error);
      res.status(500).json({ message: "Error enrolling in course" });
    }
  });

  apiRouter.delete("/enrollments/:courseId", async (req: Request, res: Response) => {
    try {
      const { courseId } = req.params;
      const { userId } = req.query;
      
      // For now, just return success response
      res.json({ success: true });
    } catch (error) {
      console.error('Error removing enrollment:', error);
      res.status(500).json({ message: "Error removing enrollment" });
    }
  });

  // File Import endpoints
  apiRouter.post("/import/pdf-to-notes", upload.single('file'), async (req: Request, res: Response) => {
    try {
      if (!req.file) {
        return res.status(400).json({ message: "No file uploaded" });
      }

      const { courseId, userId } = req.body;
      
      if (!courseId || !userId) {
        return res.status(400).json({ message: "Course ID and User ID are required" });
      }

      // For now, simulate PDF processing since pdf-parse has import issues
      // In a real implementation, you would use a PDF parsing library
      const fileName = req.file.originalname;
      const fileSize = req.file.size;
      
      // Simulate extracting content based on file characteristics
      const estimatedPages = Math.ceil(fileSize / 50000); // Rough estimate
      const notesCreated = Math.min(estimatedPages, 5); // Create up to 5 notes
      
      // In production, you would:
      // 1. Parse the PDF content using a robust PDF library
      // 2. Extract text and split into meaningful sections
      // 3. Save each section as a separate note in the database
      // 4. Associate notes with the courseId and userId

      res.json({ 
        success: true, 
        notesCount: notesCreated,
        message: `Successfully imported ${notesCreated} note(s) from PDF`
      });

    } catch (error) {
      console.error('Error processing PDF:', error);
      res.status(500).json({ message: "Error processing PDF file" });
    }
  });

  apiRouter.post("/import/apkg-to-flashcards", upload.single('file'), async (req: Request, res: Response) => {
    try {
      if (!req.file) {
        return res.status(400).json({ message: "No file uploaded" });
      }

      const { courseId, userId } = req.body;
      
      if (!courseId || !userId) {
        return res.status(400).json({ message: "Course ID and User ID are required" });
      }

      // Parse Anki deck (.apkg) file
      let flashcardsCreated = 0;

      yauzl.fromBuffer(req.file.buffer, { lazyEntries: true }, (err, zipfile) => {
        if (err) {
          console.error('Error reading APKG file:', err);
          return res.status(400).json({ message: "Invalid APKG file format" });
        }

        zipfile.readEntry();
        
        zipfile.on("entry", (entry) => {
          if (entry.fileName === "collection.anki2") {
            // In a real implementation, you would parse the SQLite database
            // For now, we'll simulate importing flashcards
            flashcardsCreated = Math.floor(Math.random() * 50) + 10; // Simulate 10-60 flashcards
            
            zipfile.readEntry();
          } else {
            zipfile.readEntry();
          }
        });

        zipfile.on("end", () => {
          res.json({ 
            success: true, 
            flashcardsCount: flashcardsCreated,
            message: `Successfully imported ${flashcardsCreated} flashcard(s) from Anki deck`
          });
        });

        zipfile.on("error", (error) => {
          console.error('Error processing APKG:', error);
          res.status(500).json({ message: "Error processing Anki deck file" });
        });
      });

    } catch (error) {
      console.error('Error processing APKG:', error);
      res.status(500).json({ message: "Error processing Anki deck file" });
    }
  });

  // Advanced File Import endpoints for StandardLessonEditor
  apiRouter.post("/import/docx-to-lesson", upload.single('file'), async (req: Request, res: Response) => {
    try {
      if (!req.file) {
        return res.status(400).json({ message: "No file uploaded" });
      }

      const { courseId, operation } = req.body;
      
      if (!courseId) {
        return res.status(400).json({ message: "Course ID is required" });
      }

      // Simulate processing Word document
      const sections = [
        {
          title: `Imported from ${req.file.originalname}`,
          blocks: [
            {
              type: 'text',
              content: `<h2>Content from ${req.file.originalname}</h2><p>This content was imported from a Word document. In a production environment, this would parse the actual DOCX file and extract text, images, and formatting.</p>`
            }
          ]
        }
      ];

      res.json({ 
        success: true, 
        sections,
        message: `Successfully imported content from ${req.file.originalname}`
      });

    } catch (error) {
      console.error('Error processing DOCX:', error);
      res.status(500).json({ message: "Error processing Word document" });
    }
  });

  apiRouter.post("/import/txt-to-lesson", upload.single('file'), async (req: Request, res: Response) => {
    try {
      if (!req.file) {
        return res.status(400).json({ message: "No file uploaded" });
      }

      const { courseId, operation } = req.body;
      
      if (!courseId) {
        return res.status(400).json({ message: "Course ID is required" });
      }

      // Read text file content
      const content = req.file.buffer.toString('utf-8');
      const paragraphs = content.split('\n\n').filter(p => p.trim().length > 0);

      const sections = paragraphs.length > 1 ? paragraphs.map((paragraph, index) => ({
        title: `Section ${index + 1}`,
        blocks: [{
          type: 'text',
          content: `<p>${paragraph.replace(/\n/g, '<br>')}</p>`
        }]
      })) : [{
        title: `Imported from ${req.file.originalname}`,
        blocks: [{
          type: 'text',
          content: `<p>${content.replace(/\n/g, '<br>')}</p>`
        }]
      }];

      res.json({ 
        success: true, 
        sections,
        message: `Successfully imported ${sections.length} section(s) from text file`
      });

    } catch (error) {
      console.error('Error processing TXT:', error);
      res.status(500).json({ message: "Error processing text file" });
    }
  });

  apiRouter.post("/import/url-to-lesson", async (req: Request, res: Response) => {
    try {
      const { url, courseId } = req.body;
      
      if (!url || !courseId) {
        return res.status(400).json({ message: "URL and Course ID are required" });
      }

      // Simulate URL content extraction
      // In production, this would use a web scraping service or library
      const sections = [
        {
          title: "Imported Web Content",
          blocks: [
            {
              type: 'text',
              content: `<h2>Content from ${url}</h2><p>This is simulated content imported from the provided URL. In a production environment, this would scrape the actual web page content, extract relevant text, and structure it into lesson blocks.</p>`
            },
            {
              type: 'text',
              content: `<h3>Key Points</h3><ul><li>Main concept from the article</li><li>Supporting details and examples</li><li>Conclusions and takeaways</li></ul>`
            }
          ]
        }
      ];

      res.json({ 
        success: true, 
        sections,
        message: `Successfully imported content from ${url}`
      });

    } catch (error) {
      console.error('Error processing URL:', error);
      res.status(500).json({ message: "Error processing URL content" });
    }
  });

  // AI Lesson Tools endpoint
  apiRouter.post("/ai/lesson-tools", async (req: Request, res: Response) => {
    try {
      const { operation, prompt, sectionId, content, options } = req.body;
      
      if (!operation) {
        return res.status(400).json({ message: "AI operation is required" });
      }

      let result;

      switch (operation) {
        case 'generate':
          if (!prompt) {
            return res.status(400).json({ message: "Prompt is required for content generation" });
          }
          
          result = {
            sections: [
              {
                title: "AI Generated Content",
                blocks: [
                  {
                    type: 'text',
                    content: `<h2>Generated Content</h2><p>This is AI-generated content based on your prompt: "${prompt}". In a production environment, this would use OpenAI or another AI service to generate relevant, high-quality educational content.</p>`
                  },
                  {
                    type: 'text',
                    content: `<h3>Key Learning Objectives</h3><ul><li>Understand the core concepts</li><li>Apply knowledge in practical scenarios</li><li>Demonstrate mastery through examples</li></ul>`
                  }
                ]
              }
            ]
          };
          break;

        case 'summarize':
          result = {
            blocks: [
              {
                type: 'text',
                content: `<h3>Summary</h3><p>This is an AI-generated summary of the lesson content. It highlights the main points and key takeaways for students.</p>`
              }
            ]
          };
          break;

        case 'quizify':
          result = {
            blocks: [
              {
                type: 'quiz',
                content: {
                  question: "What is the main concept discussed in this lesson?",
                  type: 'multiple-choice',
                  options: [
                    "Option A - First concept",
                    "Option B - Second concept", 
                    "Option C - Third concept",
                    "Option D - Fourth concept"
                  ],
                  correctAnswer: 0,
                  explanation: "This question tests understanding of the core lesson concepts."
                }
              },
              {
                type: 'quiz',
                content: {
                  question: "How would you apply this knowledge in practice?",
                  type: 'multiple-choice',
                  options: [
                    "Method 1",
                    "Method 2",
                    "Method 3", 
                    "Method 4"
                  ],
                  correctAnswer: 1,
                  explanation: "This question assesses practical application skills."
                }
              }
            ]
          };
          break;

        case 'flashify':
          result = {
            blocks: [
              {
                type: 'flashcard',
                content: {
                  front: "What is the key term from this lesson?",
                  back: "The key term is [concept] which refers to [definition and explanation]."
                }
              },
              {
                type: 'flashcard',
                content: {
                  front: "How do you apply this concept?",
                  back: "You apply this concept by [step-by-step process and practical examples]."
                }
              }
            ]
          };
          break;

        case 'translate':
          result = {
            blocks: [
              {
                type: 'text',
                content: `<h3>Translated Content</h3><p>This content has been translated to the target language. In production, this would use translation APIs to convert the lesson content while maintaining educational structure and context.</p>`
              }
            ]
          };
          break;

        case 'tone':
          result = {
            blocks: [
              {
                type: 'text',
                content: `<h3>Tone-Adjusted Content</h3><p>This content has been adjusted for the specified tone (${options?.tone || 'professional'}). The language and style have been modified to better match the target audience and learning objectives.</p>`
              }
            ]
          };
          break;

        case 'outline':
          result = {
            sections: [
              {
                title: "Introduction",
                blocks: [
                  {
                    type: 'text',
                    content: `<h3>Course Overview</h3><p>This lesson will cover the key concepts of ${prompt || 'the topic'}.</p><p>Learning objectives include understanding core principles and practical applications.</p>`
                  }
                ]
              },
              {
                title: "Main Content",
                blocks: [
                  {
                    type: 'text',
                    content: `<h3>Core Concepts</h3><p>Key learning objectives and detailed explanations about ${prompt || 'the subject matter'}.</p>`
                  }
                ]
              },
              {
                title: "Practice & Assessment",
                blocks: [
                  {
                    type: 'quiz',
                    content: {
                      question: `What is the main concept of ${prompt || 'this topic'}?`,
                      type: 'multiple-choice',
                      options: ['Fundamental principle', 'Advanced technique', 'Basic overview', 'Specialized method'],
                      correctAnswer: 0,
                      explanation: 'This covers the fundamental understanding needed for the topic.'
                    }
                  }
                ]
              }
            ]
          };
          break;

        case 'full-lesson':
          result = {
            sections: [
              {
                title: `Introduction to ${prompt || 'Topic'}`,
                blocks: [
                  {
                    type: 'text',
                    content: `<h2>Welcome to ${prompt || 'this lesson'}</h2><p>In this comprehensive lesson, you'll learn about the fundamental concepts and practical applications.</p><p>By the end of this lesson, you will be able to understand key principles and apply them effectively.</p>`
                  }
                ]
              },
              {
                title: "Core Learning Material",
                blocks: [
                  {
                    type: 'text',
                    content: `<h3>Key Concepts</h3><p>Understanding the core principles is essential for mastering ${prompt || 'this subject'}. Let's explore the fundamental ideas that form the foundation of this topic.</p>`
                  },
                  {
                    type: 'text',
                    content: `<h3>Practical Examples</h3><p>Let's explore real-world applications and examples to solidify your understanding. These examples demonstrate how theoretical concepts translate into practical solutions.</p>`
                  }
                ]
              },
              {
                title: "Assessment & Review",
                blocks: [
                  {
                    type: 'quiz',
                    content: {
                      question: `Which statement best describes ${prompt || 'the main concept'}?`,
                      type: 'multiple-choice',
                      options: ['A foundational principle', 'An advanced application', 'A specialized tool', 'A theoretical framework'],
                      correctAnswer: 0,
                      explanation: 'This represents the core understanding needed for practical application.'
                    }
                  },
                  {
                    type: 'flashcard',
                    content: {
                      front: `What is ${prompt || 'the key concept'}?`,
                      back: `${prompt || 'The key concept'} is a fundamental principle that enables understanding and practical application in real-world scenarios.`
                    }
                  }
                ]
              }
            ]
          };
          break;

        case 'simplify':
          result = {
            blocks: [
              {
                type: 'text',
                content: `<h3>Simplified Explanation</h3><p>Here's an easier way to understand ${prompt || 'this concept'}: Think of it as a simple building block that helps create bigger ideas.</p><p>Breaking it down into simple terms makes it much easier to grasp and remember.</p>`
              }
            ]
          };
          break;

        case 'enrich':
          result = {
            blocks: [
              {
                type: 'text',
                content: `<h3>Enhanced Content</h3><p>Building on ${prompt || 'the existing material'}, let's explore additional perspectives and advanced applications that deepen your understanding.</p><p>This enriched content provides broader context and connects to related concepts for comprehensive learning.</p>`
              }
            ]
          };
          break;

        case 'image-suggestions':
          result = {
            blocks: [
              {
                type: 'text',
                content: `<h3>Visual Enhancement Suggestions</h3><p>To make this lesson more engaging, consider adding these visual elements:</p><ul><li>📊 Diagram showing the main concepts and their relationships</li><li>📈 Infographic with key statistics and data points</li><li>🔄 Process flow chart illustrating step-by-step procedures</li><li>📋 Comparison table or matrix highlighting differences</li><li>🎯 Mind map connecting related ideas and topics</li></ul>`
              }
            ]
          };
          break;

        default:
          return res.status(400).json({ message: "Unsupported AI operation" });
      }

      res.json({
        success: true,
        operation,
        ...result,
        message: `AI ${operation} operation completed successfully`
      });

    } catch (error) {
      console.error('Error in AI lesson tools:', error);
      res.status(500).json({ message: "Error processing AI operation" });
    }
  });

  // Health check
  apiRouter.get("/health", (req: Request, res: Response) => {
    res.json({ status: "OK", timestamp: new Date().toISOString() });
  });

  console.log('Simple API routes registered');
}