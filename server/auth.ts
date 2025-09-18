import passport from "passport";
import { Strategy as LocalStrategy } from "passport-local";
import { Express } from "express";
import session from "express-session";
import bcrypt from "bcrypt";
import { storage } from "./storage";
import { User as SelectUser } from "@shared/schema";
import { sendRegisterWelcomeEmail, sendPasswordResetEmail } from "./email";
import { randomBytes } from "crypto";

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

  // Forgot password endpoint
  app.post("/api/v1/auth/forgot-password", async (req, res) => {
    try {
      const { email } = req.body;
      
      if (!email) {
        return res.status(400).json({ message: "Email is required" });
      }

      // Always return success to prevent user enumeration
      // Check if user exists internally
      const user = await storage.getUserByEmail(email.toLowerCase());
      
      if (user) {
        // Generate reset token
        const token = randomBytes(32).toString('hex');
        const expiresAt = new Date();
        expiresAt.setMinutes(expiresAt.getMinutes() + 45); // 45-minute expiration

        // Store the reset token using magic login links table
        await storage.createMagicLoginLink({
          userId: user.id,
          token,
          expiresAt,
        });

        // Send password reset email
        try {
          await sendPasswordResetEmail({
            email: user.email,
            fullName: user.fullName,
            resetToken: token,
          });
          console.log(`[Auth] Password reset email sent to ${email}`);
        } catch (emailError) {
          console.error('[Auth] Failed to send password reset email:', emailError);
          // Don't fail the request if email fails - log it but continue
        }
      } else {
        console.log(`[Auth] Password reset requested for non-existent email: ${email}`);
      }

      // Always return success to prevent user enumeration
      res.json({ 
        message: "If an account with that email exists, you'll receive password reset instructions."
      });
    } catch (error) {
      console.error("Forgot password error:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Validate reset token endpoint
  app.get("/api/v1/auth/validate-reset-token", async (req, res) => {
    try {
      const { token } = req.query;
      
      if (!token || typeof token !== 'string') {
        return res.status(400).json({ valid: false, message: "Token is required" });
      }

      // Get the magic login link
      const magicLink = await storage.getMagicLoginLinkByToken(token);
      
      if (!magicLink) {
        return res.status(400).json({ valid: false, message: "Invalid token" });
      }

      // Check if token has already been used
      if (magicLink.usedAt) {
        return res.status(400).json({ valid: false, message: "Token has already been used" });
      }

      // Check if token has expired
      if (new Date() > magicLink.expiresAt) {
        return res.status(400).json({ valid: false, message: "Token has expired" });
      }

      // Token is valid
      res.json({ valid: true });
    } catch (error) {
      console.error("Validate reset token error:", error);
      res.status(500).json({ valid: false, message: "Internal server error" });
    }
  });

  // Reset password endpoint
  app.post("/api/v1/auth/reset-password", async (req, res) => {
    try {
      const { token, password } = req.body;
      
      if (!token || !password) {
        return res.status(400).json({ message: "Token and password are required" });
      }

      if (password.length < 8) {
        return res.status(400).json({ message: "Password must be at least 8 characters" });
      }

      // Get the magic login link
      const magicLink = await storage.getMagicLoginLinkByToken(token);
      
      if (!magicLink) {
        return res.status(400).json({ message: "Invalid or expired reset token" });
      }

      // Check if token has already been used
      if (magicLink.usedAt) {
        return res.status(400).json({ message: "This reset link has already been used" });
      }

      // Check if token has expired
      if (new Date() > magicLink.expiresAt) {
        return res.status(400).json({ message: "Reset link has expired. Please request a new one." });
      }

      // Get the user
      const user = await storage.getUser(magicLink.userId);
      if (!user) {
        return res.status(400).json({ message: "User not found" });
      }

      // Update the user's password
      await storage.updateUserPassword(user.id, password);

      // Mark the magic link as used
      await storage.markMagicLoginLinkAsUsed(token);

      console.log(`[Auth] Password reset successful for user: ${user.email}`);
      
      res.json({ 
        message: "Password has been reset successfully. You can now sign in with your new password."
      });
    } catch (error) {
      console.error("Reset password error:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });
}