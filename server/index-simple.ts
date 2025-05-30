import express, { type Request, Response, NextFunction } from "express";
import { registerSimpleRoutes } from "./routes-simple";
import { setupVite, serveStatic, log } from "./vite";

const app = express();
app.use(express.json());
app.use(express.urlencoded({ extended: false }));

async function startServer() {
  try {
    console.log('Starting simplified server...');
    
    // Register simplified routes
    await registerSimpleRoutes(app);
    console.log('Routes registered successfully');

    // Error handling
    app.use((err: any, _req: Request, res: Response, _next: NextFunction) => {
      const status = err.status || err.statusCode || 500;
      const message = err.message || "Internal Server Error";
      res.status(status).json({ message });
    });

    // Setup Vite in development
    if (process.env.NODE_ENV === "development") {
      console.log('Setting up Vite...');
      const { setupVite } = await import("./vite");
      await setupVite(app);
    } else {
      serveStatic(app);
    }

    // Start server
    const port = 5000;
    app.listen(port, "0.0.0.0", () => {
      console.log(`Server running on port ${port}`);
    });

  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
}

startServer();