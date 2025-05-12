import * as client from "openid-client";
import { Strategy, type VerifyFunction } from "openid-client/passport";

import passport from "passport";
import session from "express-session";
import type { Express, RequestHandler } from "express";
import memoize from "memoizee";
import MemoryStore from "memorystore";

// Extend the session to include returnTo property
declare module 'express-session' {
  interface SessionData {
    returnTo?: string;
  }
}
import { storage } from "./storage";

if (!process.env.REPLIT_DOMAINS) {
  throw new Error("Environment variable REPLIT_DOMAINS not provided");
}

const getOidcConfig = memoize(
  async () => {
    return await client.discovery(
      new URL(process.env.ISSUER_URL ?? "https://replit.com/oidc"),
      process.env.REPL_ID!
    );
  },
  { maxAge: 3600 * 1000 }
);

export function getSession() {
  const sessionTtl = 7 * 24 * 60 * 60 * 1000; // 1 week
  
  // Use memory store for now until database connection is fixed
  const MemoryStoreFactory = MemoryStore(session);
  const memoryStore = new MemoryStoreFactory({
    checkPeriod: sessionTtl
  });
  
  // For non-production environments, set secure to false, otherwise true
  const isProduction = process.env.NODE_ENV === 'production';
  
  return session({
    secret: process.env.SESSION_SECRET || 'keyboard_cat',
    store: memoryStore,
    resave: true,
    saveUninitialized: true,
    rolling: true, // Resets maxAge on every response
    cookie: {
      httpOnly: true,
      secure: isProduction, // Must be false for local development
      maxAge: sessionTtl,
      path: '/',
      sameSite: isProduction ? 'none' : 'lax',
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
    await storage.upsertUser({
      id: claims["sub"],
      email: claims["email"],
      firstName: claims["first_name"],
      lastName: claims["last_name"],
      profileImageUrl: claims["profile_image_url"],
    });
    console.log("User upserted successfully:", claims["sub"]);
  } catch (error) {
    console.error("Error upserting user:", error);
  }
}

export async function setupAuth(app: Express) {
  // Set trust proxy to ensure cookies work correctly
  app.set("trust proxy", 1);
  
  // Set up session middleware first
  const sessionMiddleware = getSession();
  app.use(sessionMiddleware);
  
  // Initialize passport after session
  app.use(passport.initialize());
  app.use(passport.session());

  const config = await getOidcConfig();

  const verify: VerifyFunction = async (
    tokens: client.TokenEndpointResponse & client.TokenEndpointResponseHelpers,
    verified: passport.AuthenticateCallback
  ) => {
    const user = {};
    updateUserSession(user, tokens);
    await upsertUser(tokens.claims());
    verified(null, user);
  };

  for (const domain of process.env.REPLIT_DOMAINS!.split(",")) {
    const strategy = new Strategy(
      {
        name: `replitauth:${domain}`,
        config,
        scope: "openid email profile offline_access",
        callbackURL: `https://${domain}/api/callback`,
      },
      verify,
    );
    passport.use(strategy);
  }

  passport.serializeUser((user: Express.User, cb) => cb(null, user));
  passport.deserializeUser((user: Express.User, cb) => cb(null, user));

  app.get("/api/login", (req, res, next) => {
    // Store the return to URL if provided 
    if (req.query.returnTo) {
      req.session.returnTo = req.query.returnTo as string;
    }
    
    // Get the domain from REPLIT_DOMAINS environment variable
    const domain = process.env.REPLIT_DOMAINS!.split(",")[0];
    
    console.log("Login initiated, session ID:", req.sessionID);
    
    passport.authenticate(`replitauth:${domain}`, {
      prompt: "login consent",
      scope: ["openid", "email", "profile", "offline_access"],
    })(req, res, next);
  });

  app.get("/api/callback", (req, res, next) => {
    // Get the domain from REPLIT_DOMAINS environment variable
    const domain = process.env.REPLIT_DOMAINS!.split(",")[0];
    
    console.log("Callback received, session ID:", req.sessionID);
    
    // Custom callback to handle successful authentication
    passport.authenticate(`replitauth:${domain}`, (err: any, user: Express.User) => {
      if (err) {
        console.error("Auth callback error:", err);
        return res.redirect("/api/login");
      }
      
      if (!user) {
        console.error("No user found in auth callback");
        return res.redirect("/api/login");
      }
      
      // Log the user in
      req.login(user, (loginErr) => {
        if (loginErr) {
          console.error("Login error:", loginErr);
          return res.redirect("/api/login");
        }
        
        console.log("User logged in successfully, session ID:", req.sessionID);
        
        // Redirect to the saved returnTo or default to home
        const returnTo = req.session.returnTo || "/";
        delete req.session.returnTo;
        return res.redirect(returnTo);
      });
    })(req, res, next);
  });

  app.get("/api/logout", (req, res) => {
    // Get the domain from REPLIT_DOMAINS environment variable
    const domain = process.env.REPLIT_DOMAINS!.split(",")[0];
    
    req.logout(() => {
      res.redirect(
        client.buildEndSessionUrl(config, {
          client_id: process.env.REPL_ID!,
          post_logout_redirect_uri: `${req.protocol}://${domain}`,
        }).href
      );
    });
  });
}

export const isAuthenticated: RequestHandler = async (req, res, next) => {
  const user = req.user as any;

  if (!req.isAuthenticated() || !user.expires_at) {
    return res.status(401).json({ message: "Unauthorized" });
  }

  const now = Math.floor(Date.now() / 1000);
  if (now <= user.expires_at) {
    return next();
  }

  const refreshToken = user.refresh_token;
  if (!refreshToken) {
    return res.redirect("/api/login");
  }

  try {
    const config = await getOidcConfig();
    const tokenResponse = await client.refreshTokenGrant(config, refreshToken);
    updateUserSession(user, tokenResponse);
    return next();
  } catch (error) {
    return res.redirect("/api/login");
  }
};