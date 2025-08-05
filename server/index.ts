import express, { type Request, Response, NextFunction } from "express";
import { registerSimpleRoutes } from "./routes-simple";
import { registerRoutes } from "./routes";
import { registerWordProgressRoutes } from "./word-progress-routes";
import { enrolledCourseRoutes } from "./enrolled-course-routes";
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
    // Add health check endpoint first (without database dependencies)
    app.get('/health', (req, res) => {
      res.status(200).json({ 
        status: 'healthy', 
        timestamp: new Date().toISOString(),
        uptime: process.uptime()
      });
    });

    // Add API root endpoint for deployment health checks (not the main root)
    app.get('/api', (req, res) => {
      res.status(200).json({ 
        message: 'MentorLMS API is running',
        status: 'healthy',
        timestamp: new Date().toISOString()
      });
    });

    // Set up authentication (doesn't require database to be ready)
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

    // Register routes (some may fail if database isn't ready, but server will still start)
    try {
      await registerSimpleRoutes(app);
      await registerRoutes(app);
      registerWordProgressRoutes(app);
      app.use('/api', enrolledCourseRoutes);
    } catch (error) {
      console.error("Warning: Failed to register some routes, database may not be ready:", error);
      
      // Register minimal API routes if database registration fails
      const apiRouter = express.Router();
      apiRouter.get("/health", (req, res) => {
        res.json({ status: "ok", timestamp: new Date().toISOString() });
      });
      apiRouter.get("/status", (req, res) => {
        res.json({ 
          status: "server_running", 
          database: "unavailable",
          message: "Database connection failed, limited functionality available" 
        });
      });
      app.use("/api", apiRouter);
    }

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
      
      // Log error but don't throw in production
      if (process.env.NODE_ENV !== 'production') {
        throw err;
      }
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
    
    // Add error handling for port conflicts
    server.on('error', (err: any) => {
      if (err.code === 'EADDRINUSE') {
        console.error(`❌ Port ${port} is already in use. Attempting to kill existing processes...`);
        
        // Try to kill existing processes and retry
        import('child_process').then(({ exec }) => {
          exec(`pkill -f "tsx.*server" || pkill -f "node.*server" || true`, (error) => {
            if (error) {
              console.error('Failed to kill existing processes:', error);
              process.exit(1);
            } else {
              console.log('✅ Killed existing processes, retrying server startup...');
              setTimeout(() => {
                server.listen(port, "0.0.0.0", () => {
                  log(`serving on port ${port}`);
                  initializeDatabaseAfterStartup();
                });
              }, 2000);
            }
          });
        });
      } else {
        console.error('Server error:', err);
        process.exit(1);
      }
    });
    
    server.listen(port, "0.0.0.0", () => {
      log(`serving on port ${port}`);
      
      // Initialize database after server is listening
      initializeDatabaseAfterStartup();
    });
  } catch (error) {
    console.error("Failed to start server:", error);
    process.exit(1);
  }
})();

// Database initialization function that runs after server starts
async function initializeDatabaseAfterStartup() {
  try {
    console.log("Initializing database after server startup...");
    
    // Check if DATABASE_URL is set
    if (!process.env.DATABASE_URL && !process.env.PGHOST) {
      console.warn("⚠️  No DATABASE_URL or PGHOST found. Database features will be limited.");
      return;
    }

    // Initialize database tables
    const { createTables } = await import('./db-init');
    await createTables();
    
    // Create enrolled course feature tables
    const { createEnrolledCourseTables } = await import('./create-enrolled-course-tables');
    await createEnrolledCourseTables();

    // Create sample lessons if none exist
    const { createSampleLessons } = await import('./create-sample-lessons');
    await createSampleLessons();

    // Fix course ownership for demo user
    const { fixCourseOwnership } = await import('./fix-course-ownership');
    await fixCourseOwnership();

    console.log("✅ Database initialization completed successfully!");
    
  } catch (error) {
    console.error("❌ Database initialization failed, but server will continue running:", error);
    console.log("📝 Database-dependent features may not work until database is available");
  }
}