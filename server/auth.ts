import passport from "passport";
import { Strategy as LocalStrategy } from "passport-local";
import { Express } from "express";
import session from "express-session";
import { scrypt, randomBytes, timingSafeEqual } from "crypto";
import { promisify } from "util";
import { fallbackStorage, User as SelectUser } from "./storage-fallback";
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

export async function setupAuth(app: Express) {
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
        
        // Use fallback storage for reliable authentication
        try {
          let user = await fallbackStorage.getUserByEmail(email);
          
          // If no user exists, this shouldn't happen now as we should have the merged user
          if (!user) {
            console.log("User not found - this is unexpected, creating new user");
            const crypto = await import('crypto');
            const consistentUserId = crypto.createHash('sha256').update(email).digest('hex').substring(0, 16);
            
            const newUserData = {
              id: consistentUserId,
              email: email,
              password: await hashPassword(password),
              firstName: 'New',
              lastName: 'User',
              displayName: `User ${consistentUserId.slice(0, 8)}`,
              avatar: 'https://github.com/shadcn.png', // Use default avatar, not shared one
              bio: 'Welcome to Mentor! Update your profile to get started.',
              isPublic: true,
              currency: 500,
              createdAt: new Date(),
              updatedAt: new Date()
            };
            
            const createdUser = await fallbackStorage.createUser(newUserData);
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
          // Use a consistent ID based on email to ensure user persistence
          const crypto = await import('crypto');
          const consistentUserId = crypto.createHash('sha256').update(email).digest('hex').substring(0, 16);
          
          const fallbackUser = {
            id: consistentUserId, // Use consistent ID based on email
            email: email,
            password: undefined,
            firstName: 'Demo',
            lastName: 'User',
            displayName: 'Demo User',
            avatar: 'https://github.com/shadcn.png',
            bio: 'Demo user for testing',
            isPublic: true,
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
      // Always fetch fresh user data from database to get latest avatar/profile changes
      const user = await fallbackStorage.getUser(id);
      if (user) {
        // Fix existing users with shared profile data
        if (user.firstName === 'Oskar' && user.lastName === 'Siruk' && 
            user.avatar === '/objects/uploads/c5b8d033-7576-429d-86b6-fbf839201e36') {
          
          // Create unique profile based on email
          const updatedProfile: any = {
            firstName: user.email.includes('osiruk1e4') ? 'Oskar' : 'Cezary',
            lastName: user.email.includes('osiruk1e4') ? 'Siruk' : 'Oskar',
            displayName: user.email.includes('osiruk1e4') ? 'Oskar Siruk' : 'Cezary Oskar',
            avatar: user.email.includes('osiruk1e4') ? '/objects/uploads/c5b8d033-7576-429d-86b6-fbf839201e36' : 'https://github.com/shadcn.png',
            bio: user.email.includes('osiruk1e4') ? 'Learning enthusiast exploring new technologies and skills' : 'Welcome to Mentor! Update your profile to get started.'
          };
          
          await fallbackStorage.updateUser(id, updatedProfile);
          const updatedUser = await fallbackStorage.getUser(id);
          console.log("Fixed user profile for:", user.id, "Avatar:", updatedUser?.avatar);
          done(null, updatedUser);
        } else {
          console.log("User found during deserialization:", user.id, "Avatar:", user.avatar);
          done(null, user);
        }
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
      const existingUser = await fallbackStorage.getUserByEmail(email);
      if (existingUser) {
        return res.status(400).json({ message: "User already exists" });
      }
      
      // Create new user with consistent ID based on email
      const hashedPassword = await hashPassword(password);
      const crypto = await import('crypto');
      const consistentUserId = crypto.createHash('sha256').update(email).digest('hex').substring(0, 16);
      
      const newUser = {
        id: consistentUserId, // Use consistent ID based on email
        email,
        password: hashedPassword,
        firstName,
        lastName,
        displayName: `${firstName} ${lastName}`,
        avatar: 'https://github.com/shadcn.png',
        bio: 'New user',
        isPublic: true,
        currency: 100, // Starting currency
        createdAt: new Date(),
        updatedAt: new Date()
      };
      
      const user = await fallbackStorage.createUser(newUser);
      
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
    
    passport.authenticate("local", (err: any, user: any, info: any) => {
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
      const existingUser = await fallbackStorage.getUserByEmail(mockUser.email);
      let user;
      
      if (!existingUser) {
        user = await fallbackStorage.createUser({
          ...mockUser,
          password: 'password123', // Simple password for dev
          displayName: 'Demo User',
          avatar: 'https://github.com/shadcn.png',
          bio: 'Demo user for testing',
          isPublic: true,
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
    
    // Enhance user data with proper defaults for better UX
    const enhancedUser = {
      ...userWithoutPassword,
      firstName: userWithoutPassword.firstName || 'User',
      displayName: userWithoutPassword.displayName || userWithoutPassword.firstName || 'User',
      bio: userWithoutPassword.bio || 'Learning enthusiast exploring new technologies and skills',
      avatar: userWithoutPassword.avatar || 'https://github.com/shadcn.png',
      currency: userWithoutPassword.currency || 0,
      credits: userWithoutPassword.credits || 0,
      isPublic: userWithoutPassword.isPublic ?? true
    };
    
    res.status(200).json(enhancedUser);
  });
}

// Middleware to protect routes
export const requireAuth = (req: any, res: any, next: any) => {
  if (!req.isAuthenticated()) {
    return res.status(401).json({ message: "Authentication required" });
  }
  next();
};