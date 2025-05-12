import * as client from "openid-client";
import { Strategy, type VerifyFunction } from "openid-client/passport";
import passport from "passport";
import session from "express-session";
import type { Express, RequestHandler } from "express";
import connectPg from "connect-pg-simple";
import { storage } from "./storage";

// Session setup with memory fallback
export function getSession() {
  const sessionTtl = 7 * 24 * 60 * 60 * 1000; // 1 week
  
  // Use memory store for sessions - safer fallback
  return session({
    secret: process.env.SESSION_SECRET || "dev-session-secret",
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      secure: false,
      maxAge: sessionTtl,
      sameSite: 'lax'
    },
  });
}

function updateUserSession(
  user: any,
  tokens: client.TokenEndpointResponse & client.TokenEndpointResponseHelpers
) {
  user.claims = tokens.claims();
  user.access_token = tokens.access_token;
  user.refresh_token = tokens.refresh_token;
  user.expires_at = user.claims?.exp;
}

async function upsertUser(claims: any) {
  try {
    // Cast storage to any to resolve TypeScript error
    await (storage as any).upsertUser({
      id: claims["sub"],
      email: claims["email"],
      firstName: claims["first_name"],
      lastName: claims["last_name"],
      profileImageUrl: claims["profile_image_url"],
    });
  } catch (error) {
    console.error("Error upserting user:", error);
  }
}

export async function setupAuth(app: Express) {
  console.log("Setting up authentication...");
  
  app.set("trust proxy", 1);
  app.use(getSession());
  app.use(passport.initialize());
  app.use(passport.session());

  // OIDC configuration
  const config = await client.discovery(
    new URL("https://replit.com/oidc"),
    process.env.REPL_ID!
  );
  
  console.log("OIDC configuration loaded");
  
  // Verification function for authentication
  const verify: VerifyFunction = async (
    tokens: client.TokenEndpointResponse & client.TokenEndpointResponseHelpers,
    verified: passport.AuthenticateCallback
  ) => {
    const user = {};
    updateUserSession(user, tokens);
    await upsertUser(tokens.claims());
    verified(null, user);
  };

  // Set up passport serialization
  passport.serializeUser((user: Express.User, cb) => {
    console.log("Serializing user");
    cb(null, user);
  });
  
  passport.deserializeUser((user: Express.User, cb) => {
    console.log("Deserializing user");
    cb(null, user);
  });

  // Login endpoint
  app.get("/api/login", (req, res, next) => {
    try {
      // Store return URL if provided
      if (req.query.returnTo) {
        req.session.returnTo = req.query.returnTo as string;
      }
      
      console.log("Login initiated, creating strategy");
      
      // Create a strategy just for this request
      const strategyName = "replit-auth";
      
      // Register a new strategy for this request
      const strategy = new Strategy(
        {
          name: strategyName,
          config,
          scope: "openid email profile offline_access",
          callbackURL: `https://${req.hostname}/api/callback`,
        },
        verify
      );
      
      // Register the strategy
      passport.use(strategy);
      
      console.log("Strategy registered, authenticating...");
      
      // Authenticate with the strategy
      passport.authenticate(strategyName, {
        scope: "openid email profile offline_access",
      })(req, res, next);
    } catch (error) {
      console.error("Login error:", error);
      res.status(500).send("Authentication error");
    }
  });

  // Callback endpoint
  app.get("/api/callback", (req, res, next) => {
    try {
      console.log("Callback received");
      
      const strategyName = "replit-auth";
      
      // Handle the authentication
      passport.authenticate(strategyName, (err: any, user: Express.User) => {
        if (err) {
          console.error("Auth callback error:", err);
          return res.redirect("/api/login");
        }
        
        if (!user) {
          console.error("No user found in auth callback");
          return res.redirect("/api/login");
        }
        
        console.log("User authenticated, logging in");
        
        // Log the user in
        req.login(user, (loginErr) => {
          if (loginErr) {
            console.error("Login error:", loginErr);
            return res.redirect("/api/login");
          }
          
          console.log("User logged in successfully");
          
          // Redirect to the saved returnTo or default to home
          const returnTo = req.session.returnTo || "/";
          delete req.session.returnTo;
          
          console.log("Redirecting to", returnTo);
          return res.redirect(returnTo);
        });
      })(req, res, next);
    } catch (error) {
      console.error("Callback error:", error);
      res.status(500).send("Authentication error");
    }
  });

  // Logout endpoint
  app.get("/api/logout", (req, res) => {
    console.log("Logout initiated");
    
    req.logout(() => {
      console.log("User logged out");
      res.redirect('/');
    });
  });
  
  console.log("Authentication setup complete");
}

// Middleware to check if user is authenticated
export const isAuthenticated: RequestHandler = async (req, res, next) => {
  console.log("Checking authentication");
  
  if (!req.isAuthenticated()) {
    console.log("User not authenticated");
    return res.status(401).json({ message: "Unauthorized" });
  }
  
  const user = req.user as any;
  
  // Check token expiration
  if (user.expires_at) {
    const now = Math.floor(Date.now() / 1000);
    
    if (now > user.expires_at) {
      console.log("Token expired, attempting to refresh");
      
      // Attempt to refresh the token
      if (user.refresh_token) {
        try {
          const config = await client.discovery(
            new URL("https://replit.com/oidc"),
            process.env.REPL_ID!
          );
          
          const tokenResponse = await client.refreshTokenGrant(config, user.refresh_token);
          updateUserSession(user, tokenResponse);
          console.log("Token refreshed successfully");
        } catch (error) {
          console.error("Token refresh failed:", error);
          return res.status(401).json({ message: "Authentication expired" });
        }
      } else {
        console.log("No refresh token available");
        return res.status(401).json({ message: "Authentication expired" });
      }
    }
  }
  
  console.log("User is authenticated");
  return next();
};