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
    try {
    await createTables();
  } catch (error) {
    console.error('Database initialization failed, continuing without database:', error);
  }

    // Create sample lessons if none exist
    try {
      const { createSampleLessons } = await import('./create-sample-lessons');
      await createSampleLessons();
    } catch (error) {
      console.error('Sample lessons creation failed, continuing without samples:', error);
    }

    // Fix course ownership for demo user
    const { fixCourseOwnership } = await import('./fix-course-ownership');
    await fixCourseOwnership();

    // Set up authentication
    await setupAuth(app);

    // Serve uploads directory for static files (videos, audio, images)
    app.use('/uploads', express.static('uploads', {
      setHeaders: (res, path) => {
        if (path.endsWith('.mp4')) {
          res.setHeader('Content-Type', 'video/mp4');
        } else if (path.endsWith('.mp3')) {
          res.setHeader('Content-Type', 'audio/mpeg');
        } else if (path.endsWith('.jpg') || path.endsWith('.jpeg')) {
          res.setHeader('Content-Type', 'image/jpeg');
        } else if (path.endsWith('.png')) {
          res.setHeader('Content-Type', 'image/png');
        }
      }
    }));

    // Register routes
    await registerSimpleRoutes(app);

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

    // ALWAYS serve the app on port 5000
    // this serves both the API and the client.
    // It is the only port that is not firewalled.
    const port = 5000;
    server.listen(port, "0.0.0.0", () => {
      log(`serving on port ${port}`);
    });
  } catch (error) {
    console.error("Failed to start server:", error);
  }
})();