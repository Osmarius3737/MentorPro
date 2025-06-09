import passport from "passport";
import { Strategy as LocalStrategy } from "passport-local";
import { Express } from "express";
import session from "express-session";
import { scrypt, randomBytes, timingSafeEqual } from "crypto";
import { promisify } from "util";
import { simpleDbStorage } from "./db-storage-simple";
import { User as SelectUser } from "@shared/schema-simple";
import MemoryStore from "memorystore";

declare global {
  namespace Express {
    interface User extends SelectUser {}
  }
}

const scryptAsync = promisify(scrypt);

async function hashPassword(password: string) {
  const salt = randomBytes(16).toString("hex");
  const buf = (await scryptAsync(password, salt, 64)) as Buffer;
  return `${buf.toString("hex")}.${salt}`;
}

async function comparePasswords(supplied: string, stored: string) {
  const [hashed, salt] = stored.split(".");
  const hashedBuf = Buffer.from(hashed, "hex");
  const suppliedBuf = (await scryptAsync(supplied, salt, 64)) as Buffer;
  return timingSafeEqual(hashedBuf, suppliedBuf);
}

export function setupAuth(app: Express) {
  // Use memory store for session
  const MemoryStoreFactory = MemoryStore(session);
  const sessionStore = new MemoryStoreFactory({
    checkPeriod: 86400000 // 24 hours
  });

  const sessionSettings: session.SessionOptions = {
    secret: process.env.SESSION_SECRET || 'keyboard_cat',
    resave: true,
    saveUninitialized: true,
    store: sessionStore,
    cookie: {
      httpOnly: true,
      secure: false, // Set to false for development
      maxAge: 7 * 24 * 60 * 60 * 1000, // 1 week
    },
  };

  app.set("trust proxy", 1);
  app.use(session(sessionSettings));
  app.use(passport.initialize());
  app.use(passport.session());

  // Local strategy for username/password auth
  passport.use(
    new LocalStrategy({
      usernameField: 'email',
      passwordField: 'password'
    }, async (email, password, done) => {
      try {
        console.log("Login attempt with email:", email);
        
        // Try database first, but fallback to mock user if database is unavailable
        try {
          const user = await simpleDbStorage.getUserByEmail(email);
          
          // For development: create a default user if none exists
          if (!user) {
            console.log("User not found, creating demo user");
            // For demo, create a mock user with fixed credentials
            const mockUser = {
              id: '123456',
              email: email,
              password: await hashPassword(password),
              firstName: 'Demo',
              lastName: 'User',
              displayName: null,
              currency: 500,
              createdAt: new Date(),
              updatedAt: new Date()
            };
            
            const createdUser = await simpleDbStorage.createUser(mockUser);
            return done(null, createdUser);
          }
          
          // If user exists but no password is set (for development)
          if (!user.password) {
            // For simple storage, we'll just accept the login
            return done(null, user);
          }
          
          // Normal flow - validate password
          if (await comparePasswords(password, user.password)) {
            return done(null, user);
          } else {
            return done(null, false, { message: 'Incorrect password' });
          }
        } catch (dbError) {
          console.log("Database unavailable, using fallback authentication");
          // Database is unavailable, use fallback authentication
          const fallbackUser = {
            id: '123456',
            email: email,
            password: null,
            firstName: 'Demo',
            lastName: 'User',
            displayName: null,
            role: email === 'cesarzoskar@gmail.com' ? 'dev' : 'user',
            currency: 500,
            createdAt: new Date(),
            updatedAt: new Date()
          };
          
          // Accept any password when database is down (for development)
          return done(null, fallbackUser);
        }
      } catch (error) {
        console.error("Authentication error:", error);
        return done(error);
      }
    }),
  );

  passport.serializeUser((user, done) => {
    console.log("Serializing user:", user.id);
    done(null, user.id);
  });

  passport.deserializeUser(async (id: string, done) => {
    try {
      console.log("Deserializing user:", id);
      const user = await simpleDbStorage.getUser(id);
      if (user) {
        console.log("User found during deserialization:", user.id);
        done(null, user);
      } else {
        console.log("User not found during deserialization");
        done(null, false);
      }
    } catch (error) {
      console.error("Error during user deserialization:", error);
      done(error, null);
    }
  });

  // Registration endpoint
  app.post("/api/register", async (req, res, next) => {
    try {
      const { email, password, firstName, lastName } = req.body;
      
      // Check if user already exists
      const existingUser = await simpleDbStorage.getUserByEmail(email);
      if (existingUser) {
        return res.status(400).json({ message: "User already exists" });
      }
      
      // Create new user
      const hashedPassword = await hashPassword(password);
      const newUser = {
        id: randomBytes(8).toString('hex'),
        email,
        password: hashedPassword,
        firstName,
        lastName,
        displayName: null,
        role: email === 'cesarzoskar@gmail.com' ? 'dev' : 'user',
        currency: 100, // Starting currency
        createdAt: new Date(),
        updatedAt: new Date()
      };
      
      const user = await simpleDbStorage.createUser(newUser);
      
      // Log in the new user
      req.login(user, (err) => {
        if (err) return next(err);
        return res.status(201).json({ 
          id: user.id,
          email: user.email,
          firstName: user.firstName,
          lastName: user.lastName,
          currency: user.currency
        });
      });
    } catch (error) {
      console.error("Registration error:", error);
      res.status(500).json({ message: "Registration failed" });
    }
  });

  // Login endpoint
  app.post("/api/login", (req, res, next) => {
    console.log("Login request received:", req.body);
    
    passport.authenticate("local", (err, user, info) => {
      console.log("Passport authenticate result:", { err, user: user?.id, info });
      
      if (err) {
        console.error("Login error:", err);
        return res.status(500).json({ message: "Internal server error" });
      }
      
      if (!user) {
        return res.status(401).json({ message: info?.message || "Authentication failed" });
      }
      
      req.login(user, (loginErr) => {
        if (loginErr) {
          console.error("Login session error:", loginErr);
          return res.status(500).json({ message: "Session error" });
        }
        
        console.log("User logged in successfully:", user.id);
        // Make sure we explicitly use Express response object's json method
        return res.status(200).json({
          id: user.id,
          email: user.email,
          firstName: user.firstName,
          lastName: user.lastName,
          profileImageUrl: user.profileImageUrl,
          currency: user.currency
        });
      });
    })(req, res, next);
  });

  // Quick dev login for testing
  app.get("/api/dev-login", async (req, res, next) => {
    // Create mock user credentials
    const mockUser = {
      id: '123456',
      email: 'user@example.com',
      firstName: 'Demo',
      lastName: 'User',
      profileImageUrl: 'https://github.com/shadcn.png',
      currency: 500,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    
    // Store the user if it doesn't exist
    try {
      const existingUser = await simpleDbStorage.getUserByEmail(mockUser.email);
      let user;
      
      if (!existingUser) {
        user = await simpleDbStorage.createUser({
          ...mockUser,
          password: 'password123', // Simple password for dev
          displayName: null,
          createdAt: new Date(),
          updatedAt: new Date()
        });
      } else {
        user = existingUser;
      }
      
      // Log the user in
      req.login(user, (err) => {
        if (err) {
          console.error("Mock login error:", err);
          return res.status(500).json({ message: "Login failed" });
        }
        console.log("Mock user logged in successfully");
        return res.status(200).json(user);
      });
    } catch (error) {
      console.error("Mock user creation error:", error);
      res.status(500).json({ message: "Login failed" });
    }
  });

  // Logout endpoint
  app.post("/api/logout", (req, res) => {
    req.logout((err) => {
      if (err) {
        console.error("Logout error:", err);
        return res.status(500).json({ message: "Logout failed" });
      }
      res.status(200).json({ message: "Logged out successfully" });
    });
  });

  // Current user endpoint
  app.get("/api/user", (req, res) => {
    if (!req.isAuthenticated()) {
      return res.status(401).json({ message: "Not authenticated" });
    }
    
    // Don't send the password hash to the client
    const user = req.user as SelectUser;
    const { password, ...userWithoutPassword } = user;
    
    res.status(200).json(userWithoutPassword);
  });

  // Dev endpoint to change password for dev account
  app.post("/api/dev/change-password", async (req, res) => {
    try {
      const { email, newPassword } = req.body;
      
      // Only allow changing password for the dev account
      if (email !== 'cesarzoskar@gmail.com') {
        return res.status(403).json({ message: "Only dev account password can be changed" });
      }
      
      // Hash the new password
      const hashedPassword = await hashPassword(newPassword);
      
      // Update the user's password in the database
      const user = await simpleDbStorage.getUserByEmail(email);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }
      
      // Update password
      await simpleDbStorage.updateUserPassword(user.id, hashedPassword);
      
      res.status(200).json({ message: "Password updated successfully" });
    } catch (error) {
      console.error("Error changing password:", error);
      res.status(500).json({ message: "Failed to change password" });
    }
  });
}

// Middleware to protect routes
export const requireAuth = (req: Express.Request, res: Express.Response, next: Express.NextFunction) => {
  if (!req.isAuthenticated()) {
    return res.status(401).json({ message: "Authentication required" });
  }
  next();
};