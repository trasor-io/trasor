import passport from "passport";
import { Strategy as LocalStrategy } from "passport-local";
import { Express } from "express";
import session from "express-session";
import bcrypt from "bcrypt";
import { storage } from "./storage";
import { User as SelectUser } from "@shared/schema";
import { sendRegisterWelcomeEmail } from "./email";

declare global {
  namespace Express {
    interface User extends SelectUser {}
  }
}

export function setupAuth(app: Express) {
  // Determine if we're in production (deployed environment)
  const isProduction = process.env.NODE_ENV === 'production' || process.env.REPLIT_DEPLOYMENT === '1';
  
  const sessionSettings: session.SessionOptions = {
    secret: process.env.SESSION_SECRET || "dev-secret-key-change-in-production",
    resave: false,
    saveUninitialized: false,
    store: storage.sessionStore,
    cookie: {
      secure: isProduction, // Use secure cookies in production (HTTPS)
      httpOnly: true,
      maxAge: 24 * 60 * 60 * 1000, // 24 hours
      sameSite: 'lax', // Allow same-site requests
    },
  };

  // Trust proxy for proper HTTPS detection in production
  app.set("trust proxy", 1);
  
  // Debug logging for session configuration
  console.log(`[Auth] Session config - Production: ${isProduction}, Secure cookies: ${sessionSettings.cookie?.secure}`);
  
  app.use(session(sessionSettings));
  app.use(passport.initialize());
  app.use(passport.session());

  passport.use(
    new LocalStrategy(
      {
        usernameField: "email",
        passwordField: "password",
      },
      async (email, password, done) => {
        try {
          const user = await storage.getUserByEmail(email);
          if (!user) {
            return done(null, false, { message: "Invalid email or password" });
          }

          const isValidPassword = await bcrypt.compare(password, user.password);
          if (!isValidPassword) {
            return done(null, false, { message: "Invalid email or password" });
          }

          return done(null, user);
        } catch (error) {
          return done(error);
        }
      }
    )
  );

  passport.serializeUser((user: any, done) => {
    done(null, user.id);
  });
  
  passport.deserializeUser(async (id: number, done) => {
    try {
      const user = await storage.getUser(id);
      if (!user) {
        return done(null, false);
      }
      done(null, user);
    } catch (error) {
      console.error("Deserialize error:", error);
      done(error, null);
    }
  });

  // Register endpoint
  app.post("/api/register", async (req, res, next) => {
    try {
      const { fullName, email, password, promoCode } = req.body;
      
      // Validate input
      if (!fullName || !email || !password) {
        return res.status(400).json({ message: "Full name, email, and password are required" });
      }
      
      if (password.length < 8) {
        return res.status(400).json({ message: "Password must be at least 8 characters" });
      }
      
      // Check if user already exists
      const existingUser = await storage.getUserByEmail(email.toLowerCase());
      if (existingUser) {
        return res.status(409).json({ message: "An account with this email already exists" });
      }
      
      // Handle promo code
      let earlyTester = false;
      let trialExpirationDate = null;
      
      // Define valid promo codes (hardcoded for MVP)
      const validPromoCodes = new Set([
        "ABC123",
        "DEF456", 
        "GHI789"
      ]);
      
      if (promoCode) {
        // Trim whitespace from user input
        const trimmedPromoCode = promoCode.trim();
        
        if (validPromoCodes.has(trimmedPromoCode)) {
          earlyTester = true;
          trialExpirationDate = new Date();
          trialExpirationDate.setDate(trialExpirationDate.getDate() + 30);
          console.log(`[Register] Beta tester registered: ${email} with code ${trimmedPromoCode}`);
        } else {
          return res.status(400).json({ message: "Invalid promo code" });
        }
      }

      // Create new user
      const user = await storage.createUser({ 
        fullName, 
        email: email.toLowerCase(), 
        password 
      });
      
      // Update early tester status if applicable
      if (earlyTester) {
        await storage.updateUserEarlyTesterStatus(user.id, earlyTester, trialExpirationDate);
      }
      
      // Send welcome email
      try {
        await sendRegisterWelcomeEmail({
          email: user.email,
          fullName: user.fullName
        });
      } catch (emailError) {
        console.error('[Register] Failed to send welcome email:', emailError);
        // Don't fail registration if email fails
      }

      // Log in the user
      req.login(user, (err) => {
        if (err) return next(err);
        
        res.status(201).json({ 
          id: user.id, 
          fullName: user.fullName,
          email: user.email, 
          apiKey: user.apiKey,
          earlyTester,
          trialExpirationDate,
          plan: user.plan || 'free'
        });
      });
    } catch (error) {
      console.error("Registration error:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Login endpoint
  app.post("/api/login", passport.authenticate("local"), (req, res) => {
    res.status(200).json({ 
      id: req.user!.id, 
      email: req.user!.email, 
      apiKey: req.user!.apiKey 
    });
  });

  // Logout endpoint
  app.post("/api/logout", (req, res, next) => {
    req.logout((err) => {
      if (err) return next(err);
      res.sendStatus(200);
    });
  });

  // Get current user endpoint
  app.get("/api/user", (req, res) => {
    if (!req.isAuthenticated()) {
      console.log(`[Auth] Unauthorized access attempt - Session ID: ${req.sessionID}, User: ${req.user?.id || 'none'}`);
      return res.status(401).json({ message: "Unauthorized" });
    }

    res.json({ 
      id: req.user!.id, 
      fullName: req.user!.fullName,
      email: req.user!.email, 
      apiKey: req.user!.apiKey,
      earlyTester: req.user!.earlyTester,
      trialExpirationDate: req.user!.trialExpirationDate,
      plan: req.user!.plan || 'free'
    });
  });
}