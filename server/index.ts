import express, { type Request, Response, NextFunction } from "express";
import { registerSimpleRoutes } from "./routes-simple";
import { setupVite, serveStatic, log } from "./vite";
import { setupAuth, requireAuth } from "./auth";

const app = express();
app.use(express.json());
app.use(express.urlencoded({ extended: false }));

app.use((req, res, next) => {
  const start = Date.now();
  const path = req.path;
  let capturedJsonResponse: Record<string, any> | undefined = undefined;

  const originalResJson = res.json;
  res.json = function (bodyJson, ...args) {
    capturedJsonResponse = bodyJson;
    return originalResJson.apply(res, [bodyJson, ...args]);
  };

  res.on("finish", () => {
    const duration = Date.now() - start;
    if (path.startsWith("/api")) {
      let logLine = `${req.method} ${path} ${res.statusCode} in ${duration}ms`;
      if (capturedJsonResponse) {
        logLine += ` :: ${JSON.stringify(capturedJsonResponse)}`;
      }

      if (logLine.length > 80) {
        logLine = logLine.slice(0, 79) + "…";
      }

      log(logLine);
    }
  });

  next();
});

(async () => {
  try {
    // Initialize database tables
    const { createTables } = await import('./db-init');
    await createTables();

    // Create sample lessons if none exist
    const { createSampleLessons } = await import('./create-sample-lessons');
    await createSampleLessons();

    // Set up authentication
    await setupAuth(app);

    // Register routes
    await registerSimpleRoutes(app);

    // Register notes routes
    const notesRoutes = await import('./notes');
    app.get('/api/notes', requireAuth, notesRoutes.getNotes);
    app.get('/api/notes/search', requireAuth, notesRoutes.searchNotes);
    app.get('/api/notes/tags/popular', requireAuth, notesRoutes.getPopularTags);
    app.get('/api/notes/lesson/:lessonId', requireAuth, notesRoutes.getNotesForLesson);
    app.get('/api/notes/:id', requireAuth, notesRoutes.getNote);
    app.post('/api/notes', requireAuth, notesRoutes.createNote);
    app.put('/api/notes/:id', requireAuth, notesRoutes.updateNote);
    app.delete('/api/notes/:id', requireAuth, notesRoutes.deleteNote);
    
    app.get('/api/note-folders', requireAuth, notesRoutes.getFolders);
    app.post('/api/note-folders', requireAuth, notesRoutes.createFolder);
    app.put('/api/note-folders/:id', requireAuth, notesRoutes.updateFolder);
    app.delete('/api/note-folders/:id', requireAuth, notesRoutes.deleteFolder);

    // AI Notes Assistant routes
    const aiNotesRoutes = await import('./ai-notes-assistant');
    app.post('/api/notes/ai/generate', requireAuth, aiNotesRoutes.generateNoteContent);
    app.post('/api/notes/ai/lesson-to-note', requireAuth, aiNotesRoutes.convertLessonToNote);

    // User endpoint - use the one from auth.ts
    app.get("/api/auth/user", requireAuth, async (req, res) => {
      try {
        const user = req.user;
        if (!user) {
          return res.status(401).json({ message: "Not authenticated" });
        }

        // Return user data without password
        const { password, ...userWithoutPassword } = user;
        res.json(userWithoutPassword);
      } catch (error) {
        console.error("Error fetching user:", error);
        res.status(500).json({ message: "Internal server error" });
      }
    });

    app.use((err: any, _req: Request, res: Response, _next: NextFunction) => {
      const status = err.status || err.statusCode || 500;
      const message = err.message || "Internal Server Error";

      res.status(status).json({ message });
      throw err;
    });

    // Create HTTP server
    const { createServer } = await import("http");
    const server = createServer(app);

    // importantly only setup vite in development and after
    // setting up all the other routes so the catch-all route
    // doesn't interfere with the other routes
    if (app.get("env") === "development") {
      await setupVite(app, server);
    } else {
      serveStatic(app);
    }

    // Use environment port or default to 5000, with fallback to 0 for auto-assignment
    const preferredPort = process.env.PORT ? parseInt(process.env.PORT) : 5000;
    
    const startServer = (port: number) => {
      return new Promise<void>((resolve, reject) => {
        const onError = (err: any) => {
          if (err.code === 'EADDRINUSE' && port !== 0) {
            // If preferred port is in use, let the system assign an available port
            log(`Port ${port} is in use, trying system-assigned port...`);
            server.removeListener('error', onError);
            startServer(0).then(resolve).catch(reject);
          } else {
            reject(err);
          }
        };

        server.on('error', onError);
        
        server.listen(port, "0.0.0.0", () => {
          const actualPort = (server.address() as any)?.port;
          log(`serving on port ${actualPort}`);
          server.removeListener('error', onError);
          resolve();
        });
      });
    };

    await startServer(preferredPort);
  } catch (error) {
    console.error("Failed to start server:", error);
  }
})();