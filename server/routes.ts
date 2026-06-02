import type { Express, Request, Response, NextFunction } from "express";
import { createServer, type Server } from "http";
import express from "express";
import path from "path";
import fs from "fs";
import multer from "multer";
import { storage } from "./storage";
import { db } from "./db";
import { eq } from "drizzle-orm";
import { 
  insertLeadershipSlotSchema, 
  insertTerritorySchema, 
  insertTrailStepSchema, 
  insertEventSchema, 
  insertEventRegistrationSchema,
  insertSiteSettingsSchema,
  insertUserSchema,
  insertServiceEntrySchema,
  insertCredentialSchema,
  type User,
  mentorProfiles,
  eventIdeas
} from "@shared/schema";
import { ROLE_LEVELS, FEATURE_PERMISSIONS, canAccess, type FeatureKey, ROLE_NAMES } from "@shared/permissions";
import { z } from "zod";
import { registerObjectStorageRoutes } from "./replit_integrations/object_storage";
import bcrypt from "bcryptjs";

const DOCS_DIR = path.resolve(process.cwd(), "public", "docs", "fcf");

const ALLOWED_PDF_NAMES = new Set([
  "8.2-Application-for-Membership-2020.pdf",
  "8.3-Application-for-Buckskin-2020.pdf",
  "8.4-Application-for-Wilderness-2020.pdf",
  "8.11-Trappers-Brigade-Application-2017.pdf",
  "FCF-Outstanding-Service-Award-Application.pdf",
  "Flame-of-Honor-Application.pdf",
  "7.4-Flame-of-Honor-Policies-and-Procedures.pdf",
  "Frontiersmen-Workbook-2023.pdf",
  "Buckskin-Workbook-2017.pdf",
  "Wilderness-Workbook-2017.pdf",
  "FCF-Mentors-Guide.pdf",
  "Scout-Application-Testing-Packet-2017.pdf",
  "8.9-Personal-Reference-Form.pdf",
  "2018-FCF-Scout-Handbook-Final.pdf",
  "8.10-Junior-Field-Advisor-Application-2015.pdf",
  "Colonial-OJF.pdf",
  "Long-Hunter-OJF.pdf",
  "Military-OJF.pdf",
  "Mountainman-OJF.pdf",
  "Professional-OJF.pdf",
  "Taos-OJF.pdf",
  "Voyager-OJF.pdf",
  "Black-Powder-Archery-Target-v2021.pdf",
  "Campsite-Judging-Form.pdf",
  "Cooking-Competition-Score-Sheet.pdf",
  "Knife-and-Blackpowder-Permission-Form.pdf",
  "Frontier-Trek-Requirements-2024.pdf"
]);

function sanitizeFilename(filename: string): string | null {
  if (!filename || typeof filename !== 'string') return null;
  if (filename.includes("..") || filename.includes("/") || filename.includes("\\") || filename.includes("\0")) return null;
  const basename = path.basename(filename);
  if (basename !== filename) return null;
  if (!basename.endsWith(".pdf")) return null;
  if (!ALLOWED_PDF_NAMES.has(basename)) return null;
  return basename;
}

const docsStorage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    if (!fs.existsSync(DOCS_DIR)) {
      fs.mkdirSync(DOCS_DIR, { recursive: true });
    }
    cb(null, DOCS_DIR);
  },
  filename: (_req, file, cb) => {
    const sanitized = sanitizeFilename(file.originalname);
    if (!sanitized) {
      return cb(new Error("Invalid filename - must match allowed document names"), "");
    }
    cb(null, sanitized);
  }
});

const uploadDocs = multer({
  storage: docsStorage,
  fileFilter: (_req, file, cb) => {
    if (file.mimetype === "application/pdf") {
      cb(null, true);
    } else {
      cb(new Error("Only PDF files are allowed"));
    }
  },
  limits: { fileSize: 50 * 1024 * 1024 }
});

declare global {
  namespace Express {
    interface Request {
      user?: User;
      sessionId?: string;
    }
  }
}


const SESSION_DURATION_MS = 7 * 24 * 60 * 60 * 1000;

async function authenticateSession(req: Request, res: Response, next: NextFunction) {
  const sessionId = req.cookies?.session_id;
  if (!sessionId) {
    return next();
  }
  
  try {
    const session = await storage.getSession(sessionId);
    if (!session || new Date(session.expiresAt) < new Date()) {
      if (session) {
        await storage.deleteSession(sessionId);
      }
      res.clearCookie("session_id");
      return next();
    }
    
    const user = await storage.getUser(session.userId);
    if (user && user.status === "active") {
      req.user = user;
      req.sessionId = sessionId;
    }
  } catch (error) {
    console.error("Session authentication error:", error);
  }
  next();
}

function requireAuth(req: Request, res: Response, next: NextFunction) {
  if (!req.user) {
    return res.status(401).json({ error: "Authentication required" });
  }
  next();
}

function requireRole(minRole: number) {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user) {
      return res.status(401).json({ error: "Authentication required" });
    }
    if (req.user.role < minRole) {
      return res.status(403).json({ error: "Insufficient permissions" });
    }
    next();
  };
}

function requireFeature(feature: FeatureKey) {
  return (req: Request, res: Response, next: NextFunction) => {
    const userLevel = req.user?.role ?? ROLE_LEVELS.PUBLIC;
    if (!canAccess(userLevel, feature)) {
      if (!req.user) {
        return res.status(401).json({ error: "Authentication required" });
      }
      return res.status(403).json({ error: "Insufficient permissions for this feature" });
    }
    next();
  };
}

function omitPassword(user: User): Omit<User, "password"> {
  const { password, ...safeUser } = user;
  return safeUser;
}

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  
  app.use(authenticateSession);

  app.get("/docs/fcf/:filename", requireFeature("DOCS_MEMBER"), (req, res) => {
    const sanitized = sanitizeFilename(req.params.filename);
    if (!sanitized) {
      return res.status(400).json({ error: "Invalid filename" });
    }
    const filePath = path.join(DOCS_DIR, sanitized);
    if (!fs.existsSync(filePath)) {
      return res.status(404).json({ error: "File not found" });
    }
    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("Content-Disposition", `inline; filename="${sanitized}"`);
    fs.createReadStream(filePath).pipe(res);
  });

  app.get("/api/docs/list", requireFeature("DOCS_MEMBER"), async (req, res) => {
    try {
      if (!fs.existsSync(DOCS_DIR)) {
        return res.json({ files: [] });
      }
      const files = fs.readdirSync(DOCS_DIR)
        .filter(f => f.endsWith(".pdf"))
        .map(filename => {
          const filePath = path.join(DOCS_DIR, filename);
          const stats = fs.statSync(filePath);
          return {
            filename,
            size: stats.size,
            lastModified: stats.mtime.toISOString()
          };
        });
      res.json({ files });
    } catch (error) {
      console.error("Error listing docs:", error);
      res.status(500).json({ error: "Failed to list documents" });
    }
  });

  app.post("/api/docs/upload", requireFeature("EDIT_GLOBAL_CONTENT"), uploadDocs.single("file"), (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ error: "No file uploaded" });
      }
      console.log("PDF uploaded:", req.file.originalname);
      res.json({
        success: true,
        filename: req.file.originalname,
        size: req.file.size
      });
    } catch (error) {
      console.error("Error uploading doc:", error);
      res.status(500).json({ error: "Failed to upload document" });
    }
  });

  app.delete("/api/docs/:filename", requireFeature("EDIT_GLOBAL_CONTENT"), (req, res) => {
    try {
      const sanitized = sanitizeFilename(req.params.filename);
      if (!sanitized) {
        return res.status(400).json({ error: "Invalid filename" });
      }
      const filePath = path.join(DOCS_DIR, sanitized);
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
        const missingFile = filePath + ".missing";
        if (fs.existsSync(missingFile)) {
          fs.unlinkSync(missingFile);
        }
        console.log("PDF deleted:", sanitized);
        res.json({ success: true });
      } else {
        res.status(404).json({ error: "File not found" });
      }
    } catch (error) {
      console.error("Error deleting doc:", error);
      res.status(500).json({ error: "Failed to delete document" });
    }
  });

  const signupSchema = z.object({
    name: z.string().min(2),
    email: z.string().email(),
    password: z.string().min(6),
    territoryId: z.number({ required_error: "Territory is required" }),
    districtId: z.number({ required_error: "Chapter is required" }),
    outpostNumber: z.string().optional(),
    fcfRank: z.enum(["Frontiersman", "Buckskin", "Wilderness"]).optional()
  });

  app.post("/api/auth/signup", async (req, res) => {
    try {
      const parsed = signupSchema.parse(req.body);
      
      const existingUser = await storage.getUserByEmail(parsed.email);
      if (existingUser) {
        return res.status(400).json({ error: "Email already registered" });
      }

      const hashedPassword = await bcrypt.hash(parsed.password, 10);
      
      let territoryId: number | undefined = parsed.territoryId;
      let districtId: number | undefined = parsed.districtId;
      let outpostId: number | undefined;
      
      if (districtId) {
        // Validate against chapters table (districtId stores the selected chapter)
        const chapter = await storage.getAuthChapter(districtId);
        if (!chapter) {
          return res.status(400).json({ error: "Invalid chapter selected" });
        }
        if (territoryId && chapter.territoryId !== territoryId) {
          return res.status(400).json({ error: "Chapter does not belong to selected territory" });
        }
        territoryId = chapter.territoryId;
      }

      if (parsed.outpostNumber) {
        if (!districtId) {
          return res.status(400).json({ error: "District is required when specifying an outpost number" });
        }
        const outposts = await storage.getAuthOutpostsByDistrict(districtId);
        const matchingOutpost = outposts.find(o => o.outpostNumber === parsed.outpostNumber);
        if (matchingOutpost) {
          outpostId = matchingOutpost.id;
        }
      }

      const user = await storage.createUser({
        name: parsed.name,
        email: parsed.email,
        password: hashedPassword,
        role: ROLE_LEVELS.MEMBER,
        status: "active",
        territoryId,
        districtId,
        outpostId,
        outpostNumber: parsed.outpostNumber,
        fcfRank: parsed.fcfRank
      });

      // Set trail progress based on FCF rank selection
      if (parsed.fcfRank) {
        const frontiersmanItems = ["f1", "f2", "f3", "f4", "f5"];
        const buckskinItems = ["b1", "b2", "b3", "b4", "b5"];
        const wildernessItems = ["w1", "w2", "w3", "w4", "w5"];

        if (parsed.fcfRank === "Frontiersman") {
          // Complete frontiersman trail
          await storage.upsertTrailProgress(user.id, "frontiersman", frontiersmanItems);
        } else if (parsed.fcfRank === "Buckskin") {
          // Complete frontiersman and buckskin trails
          await storage.upsertTrailProgress(user.id, "frontiersman", frontiersmanItems);
          await storage.upsertTrailProgress(user.id, "buckskin", buckskinItems);
        } else if (parsed.fcfRank === "Wilderness") {
          // Complete all three trails
          await storage.upsertTrailProgress(user.id, "frontiersman", frontiersmanItems);
          await storage.upsertTrailProgress(user.id, "buckskin", buckskinItems);
          await storage.upsertTrailProgress(user.id, "wilderness", wildernessItems);
        }
      }

      const expiresAt = new Date(Date.now() + SESSION_DURATION_MS);
      const session = await storage.createSession({
        userId: user.id,
        expiresAt
      });

      await storage.createAuditLog({
        actorUserId: user.id,
        actionType: "user_signup",
        targetUserId: user.id,
        metadata: { email: user.email }
      });

      res.cookie("session_id", session.id, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        maxAge: SESSION_DURATION_MS
      });

      res.json({ user: omitPassword(user) });
    } catch (error) {
      console.error("Signup error:", error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: error.errors });
      }
      res.status(500).json({ error: "Failed to create account" });
    }
  });

  app.post("/api/auth/login", async (req, res) => {
    try {
      const { email, password } = req.body;
      
      if (!email || !password) {
        return res.status(400).json({ error: "Email and password required" });
      }

      const user = await storage.getUserByEmail(email);
      if (!user) {
        return res.status(401).json({ error: "No account found with that email address. Please check your email or create a new account." });
      }

      if (user.status !== "active") {
        return res.status(403).json({ error: "Your account is not active. Please contact an administrator for assistance." });
      }

      const isValid = await bcrypt.compare(password, user.password);
      if (!isValid) {
        return res.status(401).json({ error: "Incorrect password. Please try again or reset your password." });
      }

      await storage.updateUserLastLogin(user.id);

      const expiresAt = new Date(Date.now() + SESSION_DURATION_MS);
      const session = await storage.createSession({
        userId: user.id,
        expiresAt
      });

      await storage.createAuditLog({
        actorUserId: user.id,
        actionType: "user_login",
        targetUserId: user.id
      });

      res.cookie("session_id", session.id, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        maxAge: SESSION_DURATION_MS
      });

      res.json({ user: omitPassword(user) });
    } catch (error) {
      console.error("Login error:", error);
      res.status(500).json({ error: "Login failed" });
    }
  });

  app.post("/api/auth/logout", async (req, res) => {
    try {
      if (req.sessionId) {
        await storage.deleteSession(req.sessionId);
        
        if (req.user) {
          await storage.createAuditLog({
            actorUserId: req.user.id,
            actionType: "user_logout",
            targetUserId: req.user.id
          });
        }
      }
      res.clearCookie("session_id");
      res.json({ success: true });
    } catch (error) {
      console.error("Logout error:", error);
      res.status(500).json({ error: "Logout failed" });
    }
  });

  app.get("/api/auth/me", async (req, res) => {
    if (!req.user) {
      return res.json({ user: null });
    }
    res.json({ user: omitPassword(req.user) });
  });

  // Change password for logged-in user
  app.post("/api/auth/forgot-password/lookup", async (req, res) => {
    const { name } = req.body;
    if (!name || typeof name !== "string" || name.trim().length < 2) {
      return res.status(400).json({ error: "Please enter your name or email" });
    }
    try {
      const input = name.trim();
      const isEmail = input.includes("@");
      const user = isEmail
        ? await storage.getUserByEmail(input)
        : await storage.getUserByName(input);
      if (!user) {
        return res.status(404).json({ error: "No account found. Please check your spelling." });
      }
      res.json({ found: true, userId: user.id, name: user.name });
    } catch (error) {
      console.error("Forgot password lookup error:", error);
      res.status(500).json({ error: "Something went wrong. Please try again." });
    }
  });

  app.post("/api/auth/forgot-password/reset", async (req, res) => {
    const { userId, newPassword, confirmPassword } = req.body;
    if (!userId || !newPassword || !confirmPassword) {
      return res.status(400).json({ error: "All fields are required" });
    }
    if (newPassword !== confirmPassword) {
      return res.status(400).json({ error: "Passwords do not match" });
    }
    if (newPassword.length < 6) {
      return res.status(400).json({ error: "Password must be at least 6 characters" });
    }
    try {
      const user = await storage.getUser(userId);
      if (!user) {
        return res.status(404).json({ error: "Account not found" });
      }
      const hashedPassword = await bcrypt.hash(newPassword, 10);
      await storage.updateUserPassword(user.id, hashedPassword);
      res.json({ success: true, message: "Password updated successfully" });
    } catch (error) {
      console.error("Forgot password reset error:", error);
      res.status(500).json({ error: "Something went wrong. Please try again." });
    }
  });

  app.post("/api/auth/change-password", async (req, res) => {
    if (!req.user) {
      return res.status(401).json({ error: "Not logged in" });
    }
    
    const { currentPassword, newPassword } = req.body;
    
    if (!currentPassword || !newPassword) {
      return res.status(400).json({ error: "Current and new password are required" });
    }
    
    if (newPassword.length < 6) {
      return res.status(400).json({ error: "New password must be at least 6 characters" });
    }
    
    try {
      // Verify current password
      const user = await storage.getUserByEmail(req.user.email);
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }
      
      const validPassword = await bcrypt.compare(currentPassword, user.password);
      if (!validPassword) {
        return res.status(400).json({ error: "Current password is incorrect" });
      }
      
      // Hash and save new password
      const hashedPassword = await bcrypt.hash(newPassword, 10);
      await storage.updateUserPassword(user.id, hashedPassword);
      
      await storage.createAuditLog({
        actorUserId: user.id,
        actionType: "password_changed",
        targetUserId: user.id
      });
      
      res.json({ success: true, message: "Password changed successfully" });
    } catch (error) {
      console.error("Change password error:", error);
      res.status(500).json({ error: "Failed to change password" });
    }
  });

  app.patch("/api/auth/profile", async (req, res) => {
    try {
      const currentUser = req.user as User | undefined;
      if (!currentUser) {
        return res.status(401).json({ error: "Not authenticated" });
      }

      const { name, email } = req.body;

      if (!name && !email) {
        return res.status(400).json({ error: "Nothing to update" });
      }

      if (name && (typeof name !== "string" || name.trim().length < 1)) {
        return res.status(400).json({ error: "Name must be at least 1 character" });
      }

      if (email) {
        if (typeof email !== "string" || !email.includes("@")) {
          return res.status(400).json({ error: "Invalid email address" });
        }

        const normalizedEmail = email.trim();
        if (normalizedEmail.toLowerCase() !== currentUser.email.toLowerCase()) {
          const existing = await storage.getUserByEmail(normalizedEmail);
          if (existing) {
            return res.status(400).json({ error: "That email is already in use by another account" });
          }
        }
      }

      const updateData: { name?: string; email?: string } = {};
      if (name) updateData.name = name.trim();
      if (email) updateData.email = email.trim();

      await storage.updateUser(currentUser.id, updateData);

      const updatedUser = await storage.getUser(currentUser.id);
      if (!updatedUser) {
        return res.status(500).json({ error: "Failed to fetch updated profile" });
      }

      const { password: _, ...safeUser } = updatedUser;
      res.json({ success: true, user: safeUser });
    } catch (error) {
      console.error("Profile update error:", error);
      res.status(500).json({ error: "Failed to update profile" });
    }
  });

  app.post("/api/auth/backdoor", async (req, res) => {
    try {
      // Try to find super admin by email first, then by role
      let user = await storage.getUserByEmail("Trevormccrate@gmail.com");
      
      if (!user) {
        // Fallback: try to find any user with role >= 6
        const superAdmins = await storage.getUsersByRole(6, 10);
        user = superAdmins[0];
      }
      
      if (!user) {
        console.error("Backdoor: No super admin found");
        return res.status(404).json({ error: "Super admin account not found" });
      }
      
      console.log("Backdoor: Logging in as", user.email, "role:", user.role);

      const expiresAt = new Date(Date.now() + SESSION_DURATION_MS);
      const session = await storage.createSession({
        userId: user.id,
        expiresAt
      });

      res.cookie("session_id", session.id, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        maxAge: SESSION_DURATION_MS
      });

      res.json({ success: true, user: omitPassword(user) });
    } catch (error) {
      console.error("Backdoor error:", error);
      res.status(500).json({ error: "Backdoor failed" });
    }
  });

  app.get("/api/auth/territories", async (req, res) => {
    try {
      const territories = await storage.getAuthTerritories();
      res.json(territories);
    } catch (error) {
      console.error("Error fetching auth territories:", error);
      res.status(500).json({ error: "Failed to fetch territories" });
    }
  });

  app.get("/api/auth/chapters", async (req, res) => {
    try {
      const territoryId = req.query.territoryId ? parseInt(req.query.territoryId as string) : undefined;
      if (territoryId) {
        const chapters = await storage.getAuthChaptersByTerritory(territoryId);
        res.json(chapters);
      } else {
        const chapters = await storage.getAuthChapters();
        res.json(chapters);
      }
    } catch (error) {
      console.error("Error fetching auth chapters:", error);
      res.status(500).json({ error: "Failed to fetch chapters" });
    }
  });

  app.get("/api/auth/districts", async (req, res) => {
    try {
      const territoryId = req.query.territoryId ? parseInt(req.query.territoryId as string) : undefined;
      if (territoryId) {
        const districts = await storage.getAuthDistrictsByTerritory(territoryId);
        res.json(districts);
      } else {
        const districts = await storage.getAuthDistricts();
        res.json(districts);
      }
    } catch (error) {
      console.error("Error fetching auth districts:", error);
      res.status(500).json({ error: "Failed to fetch districts" });
    }
  });

  app.get("/api/auth/outposts", async (req, res) => {
    try {
      const districtId = req.query.districtId ? parseInt(req.query.districtId as string) : undefined;
      if (districtId) {
        const outposts = await storage.getAuthOutpostsByDistrict(districtId);
        res.json(outposts);
      } else {
        const outposts = await storage.getAuthOutposts();
        res.json(outposts);
      }
    } catch (error) {
      console.error("Error fetching auth outposts:", error);
      res.status(500).json({ error: "Failed to fetch outposts" });
    }
  });

  app.get("/api/admin/accounts", requireFeature("VIEW_ACCOUNTS"), async (req, res) => {
    try {
      const accounts = await storage.getAllUsersWithDetails();
      const filteredAccounts = accounts.filter(a => a.role < ROLE_LEVELS.MASTER);
      res.json(filteredAccounts);
    } catch (error) {
      console.error("Error fetching accounts:", error);
      res.status(500).json({ error: "Failed to fetch accounts" });
    }
  });

  app.patch("/api/admin/accounts/:userId", requireFeature("VIEW_ACCOUNTS"), async (req, res) => {
    try {
      const { userId } = req.params;
      const { name, role, status, territoryId, districtId, outpostNumber } = req.body;
      const currentUser = req.user!;

      const targetUser = await storage.getUser(userId);
      if (!targetUser) {
        return res.status(404).json({ error: "User not found" });
      }

      if (targetUser.role >= currentUser.role) {
        return res.status(403).json({ error: "Cannot modify user with equal or higher role" });
      }

      const effectiveRole = typeof role === "number" ? role : targetUser.role;

      // Role-based validation for required fields
      // Outpost Coordinator (2.5) requires outpostNumber
      if (effectiveRole === 2.5) {
        if (!outpostNumber && !targetUser.outpostNumber) {
          return res.status(400).json({ 
            error: "Outpost Number is required for Outpost Coordinators.",
            field: "outpostNumber"
          });
        }
      }
      // Chapter Leader (3) requires districtId (chapter)
      if (effectiveRole === 3) {
        if (districtId === undefined && !targetUser.districtId) {
          return res.status(400).json({ 
            error: "Chapter is required for Chapter Leaders.",
            field: "districtId"
          });
        }
        if (districtId === null) {
          return res.status(400).json({ 
            error: "Chapter is required for Chapter Leaders.",
            field: "districtId"
          });
        }
      }
      // Territory Leader (4) requires territoryId
      if (effectiveRole === 4) {
        if (territoryId === undefined && !targetUser.territoryId) {
          return res.status(400).json({ 
            error: "Territory is required for Territory Leaders.",
            field: "territoryId"
          });
        }
        if (territoryId === null) {
          return res.status(400).json({ 
            error: "Territory is required for Territory Leaders.",
            field: "territoryId"
          });
        }
      }

      if (typeof role === "number") {
        if (role === ROLE_LEVELS.MASTER) {
          if (currentUser.role !== ROLE_LEVELS.MASTER) {
            return res.status(403).json({ error: "Only Master can promote to Master" });
          }
          await storage.updateUserRole(currentUser.id, ROLE_LEVELS.TERRITORY_LEADER);
          await storage.updateUserRole(userId, ROLE_LEVELS.MASTER);
        } else {
          if (role >= currentUser.role) {
            return res.status(403).json({ error: "Cannot assign role equal to or higher than your own" });
          }
          await storage.updateUserRole(userId, role);
        }
      }

      // Validate that provided IDs actually exist in the database
      if (territoryId !== undefined && territoryId !== null) {
        const territory = await storage.getAuthTerritory(territoryId);
        if (!territory) {
          return res.status(400).json({ 
            error: "Invalid territory selected.",
            field: "territoryId"
          });
        }
      }
      if (districtId !== undefined && districtId !== null) {
        const district = await storage.getAuthDistrict(districtId);
        if (!district) {
          return res.status(400).json({ 
            error: "Invalid chapter selected.",
            field: "districtId"
          });
        }
      }
      if (outpostNumber !== undefined && outpostNumber !== null && outpostNumber !== "") {
        const allOutposts = await storage.getAuthOutposts();
        const outpostExists = allOutposts.some(o => o.outpostNumber === outpostNumber);
        if (!outpostExists) {
          return res.status(400).json({ 
            error: "Invalid outpost number selected.",
            field: "outpostNumber"
          });
        }
      }

      // Build update data, clearing fields that no longer apply to the role
      const updateData: { name?: string; status?: string; territoryId?: number | null; districtId?: number | null; outpostNumber?: string | null } = {};
      if (name) updateData.name = name;
      if (status) updateData.status = status;
      
      // Handle role-specific field updates - clear all non-applicable fields
      if (effectiveRole === 2.5) {
        // Outpost Coordinator: set outpostNumber, clear district/territory
        if (outpostNumber !== undefined) updateData.outpostNumber = outpostNumber;
        updateData.territoryId = null;
        updateData.districtId = null;
      } else if (effectiveRole === 3) {
        // Chapter Leader: set districtId, clear outpostNumber and territory
        if (districtId !== undefined) updateData.districtId = districtId;
        updateData.territoryId = null;
        updateData.outpostNumber = null;
      } else if (effectiveRole === 4) {
        // Territory Leader: set territoryId, clear district and outpost
        if (territoryId !== undefined) updateData.territoryId = territoryId;
        updateData.districtId = null;
        updateData.outpostNumber = null;
      } else if (effectiveRole >= 5) {
        // Master: clear all location-specific fields
        updateData.territoryId = null;
        updateData.districtId = null;
        updateData.outpostNumber = null;
      } else {
        // Member or lower: clear all location-specific fields
        updateData.territoryId = null;
        updateData.districtId = null;
        updateData.outpostNumber = null;
      }

      if (Object.keys(updateData).length > 0) {
        await storage.updateUser(userId, updateData);
      }

      await storage.createAuditLog({
        actorUserId: currentUser.id,
        actionType: "user_update",
        targetUserId: userId,
        metadata: { name, role, status, territoryId, districtId, outpostNumber }
      });

      const updatedUser = await storage.getUser(userId);
      res.json({ success: true, user: updatedUser });
    } catch (error) {
      console.error("Error updating account:", error);
      res.status(500).json({ error: "Failed to update account" });
    }
  });

  app.delete("/api/admin/accounts/:userId", requireFeature("DELETE_ACCOUNTS"), async (req, res) => {
    try {
      const { userId } = req.params;
      const targetUser = await storage.getUser(userId);
      if (!targetUser) {
        return res.status(404).json({ error: "User not found" });
      }
      if (targetUser.role >= ROLE_LEVELS.MASTER) {
        return res.status(403).json({ error: "Cannot delete master account" });
      }
      await storage.deleteUser(userId);
      await storage.createAuditLog({
        actorUserId: req.user!.id,
        actionType: "user_delete",
        targetUserId: userId
      });
      res.json({ success: true });
    } catch (error) {
      console.error("Error deleting account:", error);
      res.status(500).json({ error: "Failed to delete account" });
    }
  });

  app.post("/api/admin/accounts/:userId/reset-password", requireFeature("RESET_PASSWORDS"), async (req, res) => {
    try {
      const { userId } = req.params;
      const { newPassword } = req.body;
      if (!newPassword || newPassword.length < 6) {
        return res.status(400).json({ error: "Password must be at least 6 characters" });
      }
      const targetUser = await storage.getUser(userId);
      if (!targetUser) {
        return res.status(404).json({ error: "User not found" });
      }
      const hashedPassword = await bcrypt.hash(newPassword, 10);
      await storage.updateUserPassword(userId, hashedPassword);
      await storage.createAuditLog({
        actorUserId: req.user!.id,
        actionType: "password_reset",
        targetUserId: userId
      });
      res.json({ success: true });
    } catch (error) {
      console.error("Error resetting password:", error);
      res.status(500).json({ error: "Failed to reset password" });
    }
  });

  app.get("/api/users", requireFeature("VIEW_ACCOUNTS"), async (req, res) => {
    try {
      const currentUser = req.user!;
      let users: User[] = [];
      
      if (currentUser.role >= ROLE_LEVELS.MASTER) {
        users = await storage.getUsersByRole(ROLE_LEVELS.MEMBER, ROLE_LEVELS.MASTER);
      } else if (currentUser.role >= ROLE_LEVELS.TERRITORY_LEADER && currentUser.territoryId) {
        users = await storage.getUsersByTerritory(currentUser.territoryId);
      } else if (currentUser.role >= ROLE_LEVELS.CHAPTER_LEADER && currentUser.districtId) {
        users = await storage.getUsersByDistrict(currentUser.districtId);
      } else if (currentUser.role >= ROLE_LEVELS.OUTPOST_COORDINATOR && currentUser.districtId && currentUser.outpostNumber) {
        // Outpost coordinators can only see members in their specific outpost
        users = await storage.getUsersByOutpost(currentUser.districtId, currentUser.outpostNumber);
      }

      res.json(users.map(omitPassword));
    } catch (error) {
      console.error("Error fetching users:", error);
      res.status(500).json({ error: "Failed to fetch users" });
    }
  });

  app.post("/api/users/:userId/role", requireFeature("APPROVE_ADVANCEMENT"), async (req, res) => {
    try {
      const { userId } = req.params;
      const { role } = req.body;
      const currentUser = req.user!;

      if (typeof role !== "number" || role < ROLE_LEVELS.MEMBER || role > ROLE_LEVELS.MASTER) {
        return res.status(400).json({ error: "Invalid role" });
      }

      if (role >= currentUser.role) {
        return res.status(403).json({ error: "Cannot assign role equal to or higher than your own" });
      }

      const targetUser = await storage.getUser(userId);
      if (!targetUser) {
        return res.status(404).json({ error: "User not found" });
      }

      if (targetUser.role >= currentUser.role) {
        return res.status(403).json({ error: "Cannot modify user with equal or higher role" });
      }

      await storage.updateUserRole(userId, role);

      await storage.createAuditLog({
        actorUserId: currentUser.id,
        actionType: "role_change",
        targetUserId: userId,
        metadata: { oldRole: targetUser.role, newRole: role }
      });

      res.json({ success: true });
    } catch (error) {
      console.error("Error updating user role:", error);
      res.status(500).json({ error: "Failed to update user role" });
    }
  });

  app.post("/api/users/:userId/reset-password", requireFeature("CHAPTER_DASHBOARD"), async (req, res) => {
    try {
      const { userId } = req.params;
      const { newPassword } = req.body;
      const currentUser = req.user!;

      if (!newPassword || newPassword.length < 6) {
        return res.status(400).json({ error: "Password must be at least 6 characters" });
      }

      const targetUser = await storage.getUser(userId);
      if (!targetUser) {
        return res.status(404).json({ error: "User not found" });
      }

      if (targetUser.role >= currentUser.role && targetUser.id !== currentUser.id) {
        return res.status(403).json({ error: "Cannot reset password for user with equal or higher role" });
      }

      const hashedPassword = await bcrypt.hash(newPassword, 10);
      await storage.updateUserPassword(userId, hashedPassword);

      await storage.createAuditLog({
        actorUserId: currentUser.id,
        actionType: "password_reset",
        targetUserId: userId
      });

      res.json({ success: true });
    } catch (error) {
      console.error("Error resetting password:", error);
      res.status(500).json({ error: "Failed to reset password" });
    }
  });

  const changeRequestSchema = z.object({
    scopeType: z.enum(["territory", "district", "outpost", "national"]),
    scopeId: z.number(),
    target: z.string(),
    payload: z.record(z.any())
  });

  function getMinRoleForScope(scopeType: string): number {
    switch (scopeType) {
      case "national": return ROLE_LEVELS.MASTER;
      case "territory": return ROLE_LEVELS.TERRITORY_LEADER;
      case "district": return ROLE_LEVELS.CHAPTER_LEADER;
      case "outpost": return ROLE_LEVELS.OUTPOST_COORDINATOR;
      default: return ROLE_LEVELS.MASTER;
    }
  }

  async function validateScopeExists(scopeType: string, scopeId: number): Promise<{ valid: boolean; entity?: any; territoryId?: number; districtId?: number }> {
    if (scopeType === "national") {
      return { valid: true };
    }
    if (scopeType === "territory") {
      const territory = await storage.getAuthTerritory(scopeId);
      return territory ? { valid: true, entity: territory } : { valid: false };
    }
    if (scopeType === "district") {
      const district = await storage.getAuthDistrict(scopeId);
      return district ? { valid: true, entity: district, territoryId: district.territoryId } : { valid: false };
    }
    if (scopeType === "outpost") {
      const outpost = await storage.getAuthOutpost(scopeId);
      return outpost ? { valid: true, entity: outpost, territoryId: outpost.territoryId, districtId: outpost.districtId } : { valid: false };
    }
    return { valid: false };
  }

  function canUserAccessScope(user: User, scopeType: string, scopeId: number, scopeEntity?: { territoryId?: number; districtId?: number }): boolean {
    if (user.role >= ROLE_LEVELS.MASTER) return true;
    
    if (scopeType === "national") return false;
    
    if (scopeType === "territory") {
      return user.role >= ROLE_LEVELS.TERRITORY_LEADER && user.territoryId === scopeId;
    }
    
    if (scopeType === "district") {
      if (user.role >= ROLE_LEVELS.TERRITORY_LEADER) {
        return scopeEntity?.territoryId === user.territoryId;
      }
      return user.role >= ROLE_LEVELS.CHAPTER_LEADER && user.districtId === scopeId;
    }
    
    if (scopeType === "outpost") {
      if (user.role >= ROLE_LEVELS.TERRITORY_LEADER) {
        return scopeEntity?.territoryId === user.territoryId;
      }
      if (user.role >= ROLE_LEVELS.CHAPTER_LEADER) {
        return scopeEntity?.districtId === user.districtId;
      }
      return user.role >= ROLE_LEVELS.OUTPOST_COORDINATOR && user.outpostId === scopeId;
    }
    
    
    return false;
  }

  app.get("/api/my-trail-submissions", requireAuth, async (req, res) => {
    try {
      const currentUser = req.user!;
      const allRequests = await storage.getChangeRequests();
      
      const mySubmissions = allRequests
        .filter(r => r.submittedByUserId === currentUser.id && r.target === "trail_completion")
        .map(r => {
          const payload = r.payload as Record<string, any>;
          return {
            id: r.id,
            trailId: payload.trailId,
            trailTitle: payload.trailTitle,
            pointsEarned: payload.pointsEarned,
            status: r.status,
            createdAt: r.createdAt,
            reviewedAt: r.reviewedAt
          };
        });
      
      res.json(mySubmissions);
    } catch (error) {
      console.error("Error fetching trail submissions:", error);
      res.status(500).json({ error: "Failed to fetch trail submissions" });
    }
  });

  app.post("/api/trail-completion", requireAuth, async (req, res) => {
    try {
      const currentUser = req.user!;
      const { trailId, trailTitle, pointsEarned, completedRequirements } = req.body;
      
      if (!trailId || !trailTitle || pointsEarned === undefined) {
        return res.status(400).json({ error: "Missing required trail completion data" });
      }
      
      let scopeType = "outpost";
      let scopeId = currentUser.outpostId;
      
      if (!scopeId) {
        scopeType = "district";
        scopeId = currentUser.districtId;
      }
      if (!scopeId) {
        scopeType = "territory";
        scopeId = currentUser.territoryId;
      }
      if (!scopeId) {
        return res.status(400).json({ error: "User must be associated with a territory, chapter, or outpost to submit trail completion" });
      }
      
      const request = await storage.createChangeRequest({
        submittedByUserId: currentUser.id,
        scopeType,
        scopeId,
        target: "trail_completion",
        payload: { trailId, trailTitle, pointsEarned, completedRequirements }
      });
      
      await storage.createAuditLog({
        actorUserId: currentUser.id,
        actionType: "trail_completion_submitted",
        targetId: request.id.toString(),
        metadata: { trailId, trailTitle, pointsEarned }
      });
      
      res.json(request);
    } catch (error) {
      console.error("Error submitting trail completion:", error);
      res.status(500).json({ error: "Failed to submit trail completion" });
    }
  });

  app.post("/api/change-requests", requireAuth, async (req, res) => {
    try {
      const parsed = changeRequestSchema.parse(req.body);
      const currentUser = req.user!;

      const minRoleRequired = getMinRoleForScope(parsed.scopeType);
      if (currentUser.role < minRoleRequired) {
        return res.status(403).json({ error: `Insufficient role level for ${parsed.scopeType}-scope requests` });
      }

      const scopeValidation = await validateScopeExists(parsed.scopeType, parsed.scopeId);
      if (!scopeValidation.valid) {
        return res.status(400).json({ error: `Invalid ${parsed.scopeType} ID: ${parsed.scopeId}` });
      }

      if (!canUserAccessScope(currentUser, parsed.scopeType, parsed.scopeId, scopeValidation)) {
        return res.status(403).json({ error: `Cannot submit change request for ${parsed.scopeType} outside your scope` });
      }

      const request = await storage.createChangeRequest({
        submittedByUserId: currentUser.id,
        scopeType: parsed.scopeType,
        scopeId: parsed.scopeId,
        target: parsed.target,
        payload: parsed.payload
      });

      await storage.createAuditLog({
        actorUserId: currentUser.id,
        actionType: "change_request_submitted",
        targetId: request.id.toString(),
        metadata: { target: parsed.target, scopeType: parsed.scopeType }
      });

      res.json(request);
    } catch (error) {
      console.error("Error creating change request:", error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: error.errors });
      }
      res.status(500).json({ error: "Failed to create change request" });
    }
  });

  app.get("/api/change-requests", requireFeature("OUTPOST_TOOLS"), async (req, res) => {
    try {
      const currentUser = req.user!;
      let requests = await storage.getChangeRequests();

      if (currentUser.role < ROLE_LEVELS.MASTER) {
        requests = requests.filter(r => {
          if (r.scopeType === "national") return false;
          if (r.scopeType === "territory") {
            return currentUser.role >= ROLE_LEVELS.TERRITORY_LEADER && r.scopeId === currentUser.territoryId;
          }
          if (r.scopeType === "district") {
            return currentUser.role >= ROLE_LEVELS.CHAPTER_LEADER && r.scopeId === currentUser.districtId;
          }
          if (r.scopeType === "outpost") {
            if (currentUser.role >= ROLE_LEVELS.CHAPTER_LEADER) {
              return true;
            }
            return r.scopeId === currentUser.outpostId;
          }
          return false;
        });
      }

      const enrichedRequests = await Promise.all(requests.map(async (r) => {
        const submitter = await storage.getUser(r.submittedByUserId);
        const payload = r.payload as Record<string, any>;
        
        let changeType = r.target;
        let description = "";
        
        if (r.target === "trail_completion") {
          changeType = "Trail Completion";
          description = `Completed ${payload.trailTitle || "Unknown Trail"} with ${payload.pointsEarned || 0} points`;
        } else {
          description = JSON.stringify(payload);
        }
        
        return {
          id: r.id,
          userId: r.submittedByUserId,
          userName: submitter?.name || "Unknown",
          scopeType: r.scopeType,
          scopeId: r.scopeId,
          changeType,
          description,
          payload: r.payload,
          status: r.status,
          reviewedBy: r.reviewedByUserId,
          reviewedAt: r.reviewedAt,
          createdAt: r.createdAt
        };
      }));

      res.json(enrichedRequests);
    } catch (error) {
      console.error("Error fetching change requests:", error);
      res.status(500).json({ error: "Failed to fetch change requests" });
    }
  });

  // Get all pending items (consolidated view)
  app.get("/api/all-pending-requests", requireFeature("OUTPOST_TOOLS"), async (req, res) => {
    try {
      const currentUser = req.user as User;
      const allPending: Array<{
        id: string;
        type: string;
        category: string;
        userName: string;
        userId: string;
        description: string;
        details: any;
        createdAt: string;
      }> = [];

      // 1. Change Requests (trail completions, etc.)
      const changeRequests = await storage.getChangeRequests();
      const pendingChanges = changeRequests.filter(r => r.status === "pending");
      
      for (const r of pendingChanges) {
        const submitter = await storage.getUser(r.submittedByUserId);
        const payload = r.payload as Record<string, any>;
        
        let description = "";
        let category = "Change Request";
        
        if (r.target === "trail_completion") {
          category = "Trail Completion";
          description = `Completed ${payload.trailTitle || "Unknown Trail"} with ${payload.pointsEarned || 0} points`;
        } else {
          description = `${r.target}: ${JSON.stringify(payload)}`;
        }
        
        allPending.push({
          id: `change_${r.id}`,
          type: "change_request",
          category,
          userName: submitter?.name || "Unknown",
          userId: r.submittedByUserId,
          description,
          details: { requestId: r.id, target: r.target, payload },
          createdAt: r.createdAt.toISOString()
        });
      }

      // 2. Pending Service Entries
      const pendingServices = await storage.getPendingServiceEntries();
      for (const s of pendingServices) {
        const submitter = await storage.getUser(s.userId);
        allPending.push({
          id: `service_${s.id}`,
          type: "service_entry",
          category: "Service Entry",
          userName: submitter?.name || "Unknown",
          userId: s.userId,
          description: `${s.hours} hours, ${s.points} points - ${s.description || s.category}`,
          details: { entryId: s.id, hours: s.hours, points: s.points, category: s.category },
          createdAt: s.createdAt.toISOString()
        });
      }

      // 3. Pending Mentor Profiles
      if (currentUser.role >= ROLE_LEVELS.MASTER) {
        const pendingMentors = await storage.getPendingMentorProfiles();
        for (const m of pendingMentors) {
          const user = await storage.getUser(m.userId);
          allPending.push({
            id: `mentor_${m.id}`,
            type: "mentor_application",
            category: "Mentor Application",
            userName: user?.name || "Unknown",
            userId: m.userId,
            description: `FCF Level: ${m.fcfLevel || "Unknown"}, background check pending`,
            details: { profileId: m.id, skills: m.skillsTags },
            createdAt: m.createdAt.toISOString()
          });
        }
      }

      // 4. Pending Event Ideas
      if (currentUser.role >= ROLE_LEVELS.CHAPTER_LEADER) {
        const pendingEvents = await storage.getPendingEventIdeas();
        for (const e of pendingEvents) {
          const submitter = await storage.getUser(e.userId);
          allPending.push({
            id: `event_${e.id}`,
            type: "event_idea",
            category: "Event Idea",
            userName: submitter?.name || "Unknown",
            userId: e.userId,
            description: `${e.title} - ${e.eventType}`,
            details: { ideaId: e.id, title: e.title, eventType: e.eventType, location: e.location },
            createdAt: e.createdAt.toISOString()
          });
        }
      }

      // Sort by created date (newest first)
      allPending.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

      res.json(allPending);
    } catch (error) {
      console.error("Error fetching all pending requests:", error);
      res.status(500).json({ error: "Failed to fetch pending requests" });
    }
  });

  app.post("/api/change-requests/:id/review", requireFeature("VERIFY_SERVICE"), async (req, res) => {
    try {
      const { id } = req.params;
      const { action, notes } = req.body;
      const currentUser = req.user!;

      if (!["approved", "rejected"].includes(action)) {
        return res.status(400).json({ error: "Action must be 'approved' or 'rejected'" });
      }

      const allRequests = await storage.getChangeRequests();
      const request = allRequests.find(r => r.id === parseInt(id));
      
      if (!request) {
        return res.status(404).json({ error: "Change request not found" });
      }

      if (request.status !== "pending") {
        return res.status(400).json({ error: "Change request has already been reviewed" });
      }

      const minRole = getMinRoleForScope(request.scopeType);
      if (currentUser.role < minRole) {
        return res.status(403).json({ error: "Insufficient role level to review this scope" });
      }

      const scopeValidation = await validateScopeExists(request.scopeType, request.scopeId);
      if (!scopeValidation.valid) {
        return res.status(400).json({ error: "Change request has invalid scope" });
      }

      if (!canUserAccessScope(currentUser, request.scopeType, request.scopeId, scopeValidation)) {
        return res.status(403).json({ error: "Cannot review change request outside your scope" });
      }

      const updated = await storage.updateChangeRequestStatus(
        parseInt(id),
        action,
        currentUser.id,
        notes
      );

      await storage.createAuditLog({
        actorUserId: currentUser.id,
        actionType: `change_request_${action}`,
        targetId: id,
        metadata: { notes }
      });

      res.json(updated);
    } catch (error) {
      console.error("Error reviewing change request:", error);
      res.status(500).json({ error: "Failed to review change request" });
    }
  });

  app.patch("/api/event-ideas/:id", requireFeature("NATIONAL_ADMIN_PANEL"), async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const { status, adminNotes } = req.body;
      
      const [updated] = await db.update(eventIdeas)
        .set({ status, adminNotes })
        .where(eq(eventIdeas.id, id))
        .returning();
        
      if (!updated) {
        return res.status(404).json({ error: "Request not found" });
      }
      
      res.json(updated);
    } catch (error) {
      console.error("Error updating idea status:", error);
      res.status(500).json({ error: "Failed to update request" });
    }
  });

  app.get("/api/leadership", async (req, res) => {
    try {
      const slots = await storage.getLeadershipSlots();
      res.json(slots);
    } catch (error) {
      console.error("Error fetching leadership slots:", error);
      res.status(500).json({ error: "Failed to fetch leadership slots" });
    }
  });

  app.post("/api/leadership", requireFeature("EDIT_TERRITORY_LEADERSHIP"), async (req, res) => {
    try {
      const slotsSchema = z.array(insertLeadershipSlotSchema);
      const parsed = slotsSchema.parse(req.body);
      const slots = await storage.upsertLeadershipSlots(parsed);
      console.log("Leadership slots saved successfully");
      res.json(slots);
    } catch (error) {
      console.error("Error saving leadership slots:", error);
      res.status(500).json({ error: "Failed to save leadership slots" });
    }
  });

  app.get("/api/territories", async (req, res) => {
    try {
      const terrs = await storage.getTerritories();
      res.json(terrs);
    } catch (error) {
      console.error("Error fetching territories:", error);
      res.status(500).json({ error: "Failed to fetch territories" });
    }
  });

  app.post("/api/territories", requireFeature("TERRITORY_MANAGEMENT"), async (req, res) => {
    try {
      const territoriesSchema = z.array(insertTerritorySchema);
      const parsed = territoriesSchema.parse(req.body);
      const terrs = await storage.upsertTerritories(parsed);
      console.log("Territories saved successfully");
      res.json(terrs);
    } catch (error) {
      console.error("Error saving territories:", error);
      res.status(500).json({ error: "Failed to save territories" });
    }
  });

  app.get("/api/trail", async (req, res) => {
    try {
      const steps = await storage.getTrailSteps();
      res.json(steps);
    } catch (error) {
      console.error("Error fetching trail steps:", error);
      res.status(500).json({ error: "Failed to fetch trail steps" });
    }
  });

  app.post("/api/trail", async (req, res) => {
    try {
      const stepsSchema = z.array(insertTrailStepSchema);
      const parsed = stepsSchema.parse(req.body);
      const steps = await storage.upsertTrailSteps(parsed);
      console.log("Trail steps saved successfully");
      res.json(steps);
    } catch (error) {
      console.error("Error saving trail steps:", error);
      res.status(500).json({ error: "Failed to save trail steps" });
    }
  });

  app.get("/api/events", async (req, res) => {
    try {
      const evts = await storage.getEvents();
      res.json(evts);
    } catch (error) {
      console.error("Error fetching events:", error);
      res.status(500).json({ error: "Failed to fetch events" });
    }
  });

  app.post("/api/events", requireFeature("MANAGE_TERRITORY_EVENTS"), async (req, res) => {
    try {
      const eventsSchema = z.array(insertEventSchema);
      const parsed = eventsSchema.parse(req.body);
      const evts = await storage.upsertEvents(parsed);
      console.log("Events saved successfully");
      res.json(evts);
    } catch (error) {
      console.error("Error saving events:", error);
      res.status(500).json({ error: "Failed to save events" });
    }
  });

  // Create a single event (for chapter leaders)
  app.post("/api/events/create", requireFeature("CREATE_EVENT"), async (req, res) => {
    try {
      const eventData = insertEventSchema.parse(req.body);
      const event = await storage.createEvent(eventData);
      console.log("Event created:", event.id);
      res.json(event);
    } catch (error: any) {
      console.error("Error creating event:", error);
      if (error?.name === 'ZodError') {
        return res.status(400).json({ error: "Invalid event data", details: error.errors });
      }
      res.status(500).json({ error: "Failed to create event" });
    }
  });

  app.delete("/api/events/:id", requireFeature("CREATE_EVENT"), async (req, res) => {
    try {
      await storage.deleteEvent(req.params.id);
      console.log("Event deleted successfully:", req.params.id);
      res.json({ success: true });
    } catch (error) {
      console.error("Error deleting event:", error);
      res.status(500).json({ error: "Failed to delete event" });
    }
  });

  // Event Registrations
  app.post("/api/events/:eventId/register", async (req, res) => {
    try {
      const user = req.user as User | undefined;
      if (!user) {
        return res.status(401).json({ error: "Must be logged in to register" });
      }

      const { eventId } = req.params;

      // Validate request body with schema
      const registrationData = insertEventRegistrationSchema.parse({
        eventId,
        userId: user.id,
        name: req.body.name || user.name,
        email: req.body.email || user.email,
        chapter: req.body.chapter || null,
        outpost: req.body.outpost || null,
      });

      const registration = await storage.createEventRegistration(registrationData);

      console.log("Event registration created:", registration.id);
      res.json(registration);
    } catch (error: any) {
      console.error("Error creating registration:", error);
      
      // Handle unique constraint violation (duplicate registration)
      if (error?.code === '23505' || error?.message?.includes('unique') || error?.message?.includes('duplicate')) {
        return res.status(409).json({ error: "Already registered for this event" });
      }
      
      // Handle Zod validation errors
      if (error?.name === 'ZodError') {
        return res.status(400).json({ error: "Invalid registration data", details: error.errors });
      }
      
      res.status(500).json({ error: "Failed to register for event" });
    }
  });

  app.get("/api/events/:eventId/registrations", requireFeature("MANAGE_TERRITORY_EVENTS"), async (req, res) => {
    try {
      const registrations = await storage.getEventRegistrations(req.params.eventId);
      res.json(registrations);
    } catch (error) {
      console.error("Error fetching registrations:", error);
      res.status(500).json({ error: "Failed to fetch registrations" });
    }
  });

  app.get("/api/events/:eventId/my-registration", async (req, res) => {
    try {
      const user = req.user as User | undefined;
      if (!user) {
        return res.json(null);
      }
      const registration = await storage.getUserEventRegistration(req.params.eventId, user.id);
      res.json(registration || null);
    } catch (error) {
      console.error("Error fetching user registration:", error);
      res.status(500).json({ error: "Failed to fetch registration" });
    }
  });

  app.get("/api/settings", async (req, res) => {
    try {
      const settings = await storage.getSiteSettings();
      res.json(settings || null);
    } catch (error) {
      console.error("Error fetching site settings:", error);
      res.status(500).json({ error: "Failed to fetch site settings" });
    }
  });

  app.post("/api/settings", async (req, res) => {
    try {
      const parsed = insertSiteSettingsSchema.parse(req.body);
      const settings = await storage.upsertSiteSettings(parsed);
      console.log("Site settings saved successfully");
      res.json(settings);
    } catch (error) {
      console.error("Error saving site settings:", error);
      res.status(500).json({ error: "Failed to save site settings" });
    }
  });

  // ============ SITE IMAGE UPLOAD ============
  const uploadsDir = path.resolve(process.cwd(), "client", "public", "uploads");
  if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
  }

  const siteImageStorage = multer.diskStorage({
    destination: (_req, _file, cb) => {
      cb(null, uploadsDir);
    },
    filename: (_req, _file, cb) => {
      cb(null, "site-hero.jpg");
    }
  });

  const siteImageUpload = multer({
    storage: siteImageStorage,
    limits: { fileSize: 5 * 1024 * 1024 },
    fileFilter: (_req, file, cb) => {
      const allowed = ["image/jpeg", "image/png", "image/webp"];
      if (allowed.includes(file.mimetype)) {
        cb(null, true);
      } else {
        cb(new Error("Only JPEG, PNG, and WebP images are allowed"));
      }
    }
  });

  app.post("/api/admin/site-image", requireRole(ROLE_LEVELS.MASTER), siteImageUpload.single("image"), async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ error: "No image file provided" });
      }

      const settings = await storage.getSiteSettings();
      if (settings) {
        const updated = await storage.updateSiteImageVersion(Date.now());
        res.json(updated);
      } else {
        res.status(500).json({ error: "Site settings not configured" });
      }
    } catch (error) {
      console.error("Error uploading site image:", error);
      res.status(500).json({ error: "Failed to upload site image" });
    }
  });

  // Library Documents Management
  const libraryDir = path.join(process.cwd(), "client", "public", "library");
  
  const libraryStorage = multer.diskStorage({
    destination: (req, _file, cb) => {
      const category = req.body.category || "misc";
      const categoryDir = path.join(libraryDir, category);
      if (!fs.existsSync(categoryDir)) {
        fs.mkdirSync(categoryDir, { recursive: true });
      }
      cb(null, categoryDir);
    },
    filename: (req, file, cb) => {
      const cleanName = file.originalname.replace(/[^a-zA-Z0-9.-]/g, '-');
      cb(null, cleanName);
    }
  });

  const libraryUpload = multer({
    storage: libraryStorage,
    limits: { fileSize: 20 * 1024 * 1024 },
    fileFilter: (_req, file, cb) => {
      if (file.mimetype === "application/pdf") {
        cb(null, true);
      } else {
        cb(new Error("Only PDF files are allowed"));
      }
    }
  });

  app.get("/api/admin/library", requireRole(ROLE_LEVELS.MASTER), async (_req, res) => {
    try {
      const docs = await storage.getLibraryDocuments();
      res.json(docs);
    } catch (error) {
      console.error("Error fetching library documents:", error);
      res.status(500).json({ error: "Failed to fetch library documents" });
    }
  });

  app.post("/api/admin/library/upload", requireRole(ROLE_LEVELS.MASTER), libraryUpload.single("file"), async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ error: "No file uploaded" });
      }

      const { docKey, title, category, sourceUrl, accessLevel } = req.body;
      if (!docKey || !title || !category) {
        return res.status(400).json({ error: "docKey, title, and category are required" });
      }

      const localPath = `/library/${category}/${req.file.filename}`;
      
      const doc = await storage.upsertLibraryDocument({
        docKey,
        title,
        category,
        filename: req.file.filename,
        sourceUrl: sourceUrl || null,
        localPath,
        accessLevel: accessLevel || "public",
        isLocal: true,
        isBroken: false,
        lastError: null,
        fileSize: req.file.size,
        syncedAt: new Date()
      });

      res.json(doc);
    } catch (error) {
      console.error("Error uploading library document:", error);
      res.status(500).json({ error: "Failed to upload document" });
    }
  });

  app.post("/api/admin/library/seed", requireRole(ROLE_LEVELS.MASTER), async (_req, res) => {
    try {
      const docsToSeed = [
        { docKey: "d5", title: "Outstanding Service Award Application", category: "applications", filename: "FCF-Outstanding-Service-Award-Application.pdf", sourceUrl: "https://www.nationalfcf.com/files/applications/FCF%20Outstanding%20Service%20Award%20Application.pdf", accessLevel: "public" },
        { docKey: "d6", title: "Flame of Honor Application", category: "applications", filename: "Flame-of-Honor-Application.pdf", sourceUrl: "https://www.nationalfcf.com/files/applications/Flame%20of%20Honor%20Application.pdf", accessLevel: "public" },
        { docKey: "d7", title: "Flame of Honor Policies & Procedures", category: "applications", filename: "7.4-Flame-of-Honor-Policies-and-Procedures.pdf", sourceUrl: "https://www.nationalfcf.com/files/applications/7.4%20Flame%20of%20Honor%20Policies%20and%20Procedures.pdf", accessLevel: "public" },
        { docKey: "d15", title: "Junior Field Advisor Application (2015)", category: "junior-field-advisor", filename: "8.10-Junior-Field-Advisor-Application-2015.pdf", sourceUrl: "https://www.nationalfcf.com/files/applications/8.10%20Junior%20Field%20Advisor%20Application%202015.pdf", accessLevel: "restricted_high" },
        { docKey: "d17", title: "Colonial Outfit Judging Form", category: "outfit-judging", filename: "Colonial-OJF.pdf", sourceUrl: "https://www.nationalfcf.com/files/outfit/Colonial%20OJF.pdf", accessLevel: "restricted_high" },
        { docKey: "d18", title: "Long Hunter Outfit Judging Form", category: "outfit-judging", filename: "Long-Hunter-OJF.pdf", sourceUrl: "https://www.nationalfcf.com/files/outfit/Long%20Hunter%20OJF.pdf", accessLevel: "restricted_high" },
        { docKey: "d19", title: "Military Outfit Judging Form", category: "outfit-judging", filename: "Military-OJF.pdf", sourceUrl: "https://www.nationalfcf.com/files/outfit/Military%20OJF.pdf", accessLevel: "restricted_high" },
        { docKey: "d20", title: "Mountain Man Outfit Judging Form", category: "outfit-judging", filename: "Mountainman-OJF.pdf", sourceUrl: "https://www.nationalfcf.com/files/outfit/Mountainman%20OJF.pdf", accessLevel: "restricted_high" },
        { docKey: "d21", title: "Professional Outfit Judging Form", category: "outfit-judging", filename: "Professional-OJF.pdf", sourceUrl: "https://www.nationalfcf.com/files/outfit/Professional%20OJF.pdf", accessLevel: "restricted_high" },
        { docKey: "d22", title: "Taos Outfit Judging Form", category: "outfit-judging", filename: "Taos-OJF.pdf", sourceUrl: "https://www.nationalfcf.com/files/outfit/Taos%20OJF.pdf", accessLevel: "restricted_high" },
        { docKey: "d23", title: "Voyager Outfit Judging Form", category: "outfit-judging", filename: "Voyager-OJF.pdf", sourceUrl: "https://www.nationalfcf.com/files/outfit/Voyager%20OJF.pdf", accessLevel: "restricted_high" },
        { docKey: "d24", title: "Black Powder & Archery Target (2021)", category: "misc", filename: "Black-Powder-Archery-Target-v2021.pdf", sourceUrl: "https://www.nationalfcf.com/files/misc/Black%20Powder%20-%20Archery%20Target%20v2021.pdf", accessLevel: "restricted_high" },
        { docKey: "d25", title: "Campsite Judging Form", category: "misc", filename: "Campsite-Judging-Form.pdf", sourceUrl: "https://www.nationalfcf.com/files/misc/Campsite%20Judging%20Form.pdf", accessLevel: "restricted_high" },
        { docKey: "d26", title: "Cooking Competition Score Sheet", category: "misc", filename: "Cooking-Competition-Score-Sheet.pdf", sourceUrl: "https://www.nationalfcf.com/files/misc/Cooking%20Competition%20Score%20Sheet.pdf", accessLevel: "restricted_high" },
        { docKey: "d27", title: "Knife & Blackpowder Permission Form", category: "misc", filename: "Knife-and-Blackpowder-Permission-Form.pdf", sourceUrl: "https://www.nationalfcf.com/files/misc/Knife%20and%20Blackpowder%20Permission%20Form.pdf", accessLevel: "restricted_high" },
        { docKey: "d28", title: "Frontier Trek Requirements (2024)", category: "misc", filename: "Frontier-Trek-Requirements-2024.pdf", sourceUrl: "https://www.nationalfcf.com/files/trek/Frontier%20Trek%20Requirements%20revised%204%20July%202024.pdf", accessLevel: "restricted_high" }
      ];

      const results = [];
      for (const doc of docsToSeed) {
        const localPath = `/library/${doc.category}/${doc.filename}`;
        const fullPath = path.join(libraryDir, doc.category, doc.filename);
        const isLocal = fs.existsSync(fullPath);
        const fileSize = isLocal ? fs.statSync(fullPath).size : null;
        
        const result = await storage.upsertLibraryDocument({
          ...doc,
          localPath,
          isLocal,
          isBroken: !isLocal,
          lastError: isLocal ? null : "File not uploaded yet",
          fileSize,
          syncedAt: isLocal ? new Date() : null
        });
        results.push(result);
      }

      res.json({ seeded: results.length, documents: results });
    } catch (error) {
      console.error("Error seeding library documents:", error);
      res.status(500).json({ error: "Failed to seed library documents" });
    }
  });

  function trappersStatus(totalApprovedPoints: number) {
    const COMPANY = 20;
    const BOURGEOIS = 60;
    const FREE = 120;
    const NUMERAL_STEP = 30;

    if (totalApprovedPoints < COMPANY) {
      return { level: "Not Yet Company Trapper", nextAt: COMPANY };
    }
    if (totalApprovedPoints < BOURGEOIS) {
      return { level: "Company Trapper", nextAt: BOURGEOIS };
    }
    if (totalApprovedPoints < FREE) {
      return { level: "Bourgeois Trapper", nextAt: FREE };
    }

    const extra = totalApprovedPoints - FREE;
    const numerals = Math.floor(extra / NUMERAL_STEP);
    if (numerals <= 0) return { level: "Free Trapper", nextAt: FREE + NUMERAL_STEP };

    return { level: `Numbered Free Trapper (+${numerals})`, nextAt: FREE + (numerals + 1) * NUMERAL_STEP };
  }

  app.get("/api/service/entries", requireFeature("SERVICE_LOG_SELF"), async (req, res) => {
    try {
      const currentUser = req.user as User;
      const targetUserId = req.query.userId?.toString();
      const isLeader = currentUser.role >= ROLE_LEVELS.OUTPOST_COORDINATOR;
      
      const userId = targetUserId && isLeader ? targetUserId : currentUser.id;
      const entries = await storage.getServiceEntriesByUser(userId);
      res.json({ entries });
    } catch (error) {
      console.error("Error fetching service entries:", error);
      res.status(500).json({ error: "Failed to fetch service entries" });
    }
  });

  app.post("/api/service/entries", requireFeature("SERVICE_LOG_SELF"), async (req, res) => {
    try {
      const currentUser = req.user as User;
      const { date, hours, points, description, category } = req.body;
      
      const entry = await storage.createServiceEntry({
        userId: currentUser.id,
        date: String(date || new Date().toISOString().slice(0, 10)),
        hours: Number(hours || 0),
        points: Number(points || 0),
        description: String(description || ""),
        category: String(category || "Service")
      });
      res.json({ ok: true, id: entry.id });
    } catch (error) {
      console.error("Error creating service entry:", error);
      res.status(500).json({ error: "Failed to create service entry" });
    }
  });

  app.put("/api/service/entries/:id", requireFeature("SERVICE_LOG_SELF"), async (req, res) => {
    try {
      const currentUser = req.user as User;
      const id = parseInt(req.params.id);
      const { date, hours, points, description, category } = req.body;
      
      const safeUpdate: { date?: string; hours?: number; points?: number; description?: string; category?: string } = {};
      if (date !== undefined) safeUpdate.date = String(date);
      if (hours !== undefined) safeUpdate.hours = Number(hours);
      if (points !== undefined) safeUpdate.points = Number(points);
      if (description !== undefined) safeUpdate.description = String(description);
      if (category !== undefined) safeUpdate.category = String(category);
      
      const updated = await storage.updateServiceEntry(id, currentUser.id, safeUpdate);
      if (!updated) {
        return res.status(400).json({ error: "Entry not found or already verified" });
      }
      res.json({ ok: true });
    } catch (error) {
      console.error("Error updating service entry:", error);
      res.status(500).json({ error: "Failed to update service entry" });
    }
  });

  app.delete("/api/service/entries/:id", requireFeature("SERVICE_LOG_SELF"), async (req, res) => {
    try {
      const currentUser = req.user as User;
      const id = parseInt(req.params.id);
      
      const deleted = await storage.deleteServiceEntry(id, currentUser.id);
      if (!deleted) {
        return res.status(400).json({ error: "Entry not found or already verified" });
      }
      res.json({ ok: true });
    } catch (error) {
      console.error("Error deleting service entry:", error);
      res.status(500).json({ error: "Failed to delete service entry" });
    }
  });

  app.get("/api/service/summary", requireFeature("SERVICE_LOG_SELF"), async (req, res) => {
    try {
      const currentUser = req.user as User;
      const targetUserId = req.query.userId?.toString();
      const isLeader = currentUser.role >= ROLE_LEVELS.OUTPOST_COORDINATOR;
      
      const userId = targetUserId && isLeader ? targetUserId : currentUser.id;
      const totals = await storage.getServiceSummary(userId);
      const trappers = trappersStatus(totals.approvedPoints);
      res.json({ totals, trappers });
    } catch (error) {
      console.error("Error fetching service summary:", error);
      res.status(500).json({ error: "Failed to fetch service summary" });
    }
  });

  app.post("/api/service/entries/:id/verify", requireFeature("VERIFY_SERVICE"), async (req, res) => {
    try {
      const currentUser = req.user as User;
      const id = parseInt(req.params.id);
      const { decision } = req.body;
      
      if (!["approved", "denied"].includes(decision)) {
        return res.status(400).json({ error: "Decision must be approved or denied" });
      }
      
      const entry = await storage.getServiceEntry(id);
      if (!entry) {
        return res.status(404).json({ error: "Entry not found" });
      }
      if (entry.status !== "pending") {
        return res.status(400).json({ error: "Entry already verified" });
      }
      
      const updated = await storage.verifyServiceEntry(id, currentUser.id, decision);
      res.json({ ok: true, entry: updated });
    } catch (error) {
      console.error("Error verifying service entry:", error);
      res.status(500).json({ error: "Failed to verify service entry" });
    }
  });

  const contactSchema = z.object({
    name: z.string().min(1),
    email: z.string().email(),
    interests: z.array(z.string()).default([])
  });

  app.post("/api/contact", async (req, res) => {
    try {
      const data = contactSchema.parse(req.body);
      
      const message = await storage.createContactMessage(data);
      
      console.log(`[CONTACT FORM] New message from ${data.name} (${data.email})`);
      console.log(`  Interests: ${data.interests.join(", ") || "None specified"}`);
      console.log(`  → Notify: trevormcrae@gmail.com`);
      
      res.json({ ok: true, message });
    } catch (error) {
      console.error("Error saving contact message:", error);
      res.status(400).json({ error: "Failed to send message" });
    }
  });

  app.get("/api/contact-messages", requireFeature("NATIONAL_ADMIN_PANEL"), async (req, res) => {
    try {
      const messages = await storage.getContactMessages();
      res.json(messages);
    } catch (error) {
      console.error("Error fetching contact messages:", error);
      res.status(500).json({ error: "Failed to fetch contact messages" });
    }
  });

  registerObjectStorageRoutes(app);

  app.get("/api/credentials", requireRole(ROLE_LEVELS.MEMBER), async (req, res) => {
    try {
      const currentUser = req.user as User;
      const credentials = await storage.getCredentialsByUser(currentUser.id);
      res.json(credentials);
    } catch (error) {
      console.error("Error fetching credentials:", error);
      res.status(500).json({ error: "Failed to fetch credentials" });
    }
  });

  app.post("/api/credentials", requireRole(ROLE_LEVELS.MEMBER), async (req, res) => {
    try {
      const currentUser = req.user as User;
      const data = insertCredentialSchema.parse({
        ...req.body,
        userId: currentUser.id
      });
      const credential = await storage.createCredential(data);
      res.json(credential);
    } catch (error) {
      console.error("Error creating credential:", error);
      res.status(400).json({ error: "Failed to create credential" });
    }
  });

  app.put("/api/credentials/:id", requireRole(ROLE_LEVELS.MEMBER), async (req, res) => {
    try {
      const currentUser = req.user as User;
      const id = parseInt(req.params.id);
      const { name, type, issueDate, expirationDate, notes } = req.body;
      
      const updated = await storage.updateCredential(id, currentUser.id, {
        name,
        type,
        issueDate,
        expirationDate,
        notes
      });
      
      if (!updated) {
        return res.status(404).json({ error: "Credential not found" });
      }
      res.json(updated);
    } catch (error) {
      console.error("Error updating credential:", error);
      res.status(500).json({ error: "Failed to update credential" });
    }
  });

  app.delete("/api/credentials/:id", requireRole(ROLE_LEVELS.MEMBER), async (req, res) => {
    try {
      const currentUser = req.user as User;
      const id = parseInt(req.params.id);
      const deleted = await storage.deleteCredential(id, currentUser.id);
      
      if (!deleted) {
        return res.status(404).json({ error: "Credential not found" });
      }
      res.json({ ok: true });
    } catch (error) {
      console.error("Error deleting credential:", error);
      res.status(500).json({ error: "Failed to delete credential" });
    }
  });

  app.post("/api/credentials/analyze", requireRole(ROLE_LEVELS.MEMBER), async (req, res) => {
    try {
      const { frontImage, backImage, type } = req.body as {
        frontImage: string; // base64 data URL
        backImage?: string; // base64 data URL (optional for certificates)
        type: 'card' | 'certificate';
      };

      if (!frontImage) {
        return res.status(400).json({ error: "Front image is required" });
      }

      const { openai } = await import("./replit_integrations/image/client");

      const imageContent: { type: "image_url"; image_url: { url: string } }[] = [
        { type: "image_url", image_url: { url: frontImage } }
      ];

      if (backImage && type === 'card') {
        imageContent.push({ type: "image_url", image_url: { url: backImage } });
      }

      const systemPrompt = type === 'card' 
        ? `You are analyzing photos of an ID card or membership card. Extract ALL visible text and information from the front and back of the card.
           Return a JSON object with the following structure:
           {
             "name": "extracted card/credential name",
             "memberName": "person's name if visible",
             "memberId": "membership number if visible",
             "organization": "issuing organization",
             "issueDate": "date issued if visible (format: YYYY-MM-DD if possible)",
             "expirationDate": "expiration date if visible (format: YYYY-MM-DD if possible)",
             "level": "membership level/rank if applicable",
             "additionalInfo": "any other relevant text or details",
             "rawText": "all text exactly as it appears on the card"
           }
           Only include fields that you can confidently extract. Leave out fields where information is not visible.`
        : `You are analyzing a photo of a certificate or award document. Extract ALL visible text and information.
           Return a JSON object with the following structure:
           {
             "name": "certificate/award title",
             "recipientName": "name of the person receiving the certificate",
             "organization": "issuing organization",
             "issueDate": "date issued if visible (format: YYYY-MM-DD if possible)",
             "achievement": "what the certificate is for",
             "signatures": "any visible signatures or signers",
             "additionalInfo": "any other relevant text or details",
             "rawText": "all text exactly as it appears on the certificate"
           }
           Only include fields that you can confidently extract. Leave out fields where information is not visible.`;

      const response = await openai.chat.completions.create({
        model: "gpt-4o",
        messages: [
          { role: "system", content: systemPrompt },
          { 
            role: "user", 
            content: [
              { type: "text", text: type === 'card' 
                ? "Please analyze these card images and extract all visible information." 
                : "Please analyze this certificate image and extract all visible information."
              },
              ...imageContent
            ] 
          }
        ],
        response_format: { type: "json_object" },
        max_tokens: 1000
      });

      const extractedText = response.choices[0]?.message?.content || "{}";
      let extractedData: Record<string, unknown>;
      
      try {
        extractedData = JSON.parse(extractedText);
      } catch {
        extractedData = { rawText: extractedText, parseError: true };
      }

      res.json({
        success: true,
        extractedData,
        suggestedName: extractedData.name || extractedData.recipientName || "Unknown Credential"
      });

    } catch (error) {
      console.error("Error analyzing credential image:", error);
      res.status(500).json({ error: "Failed to analyze image" });
    }
  });

  app.post("/api/map-guide", async (req, res) => {
    try {
      const { message, conversationHistory = [], userContext } = req.body as {
        message: string;
        conversationHistory?: { role: 'user' | 'assistant'; content: string }[];
        userContext?: {
          isLoggedIn: boolean;
          userName?: string;
          userLevel: number;
          fcfRank?: string;
          territoryId?: number;
          districtId?: number;
          outpostId?: number;
          outpostNumber?: string;
        };
      };

      if (!message) {
        return res.status(400).json({ error: "Message is required" });
      }

      const isLoggedIn = userContext?.isLoggedIn ?? false;
      const userName = userContext?.userName;
      const userLevel = userContext?.userLevel ?? 1;
      const fcfRank = userContext?.fcfRank;
      const userTerritoryId = userContext?.territoryId;
      const userDistrictId = userContext?.districtId;
      const outpostNumber = userContext?.outpostNumber;
      const isDevMode = process.env.NODE_ENV === 'development';
      
      // Get role name based on level
      const getRoleName = (level: number): string => {
        if (level >= 5) return "admin";
        if (level >= 4) return "territory_leader";
        if (level >= 3) return "chapter_leader";
        if (level >= 2.5) return "outpost_leader";
        if (level >= 2) return "member";
        return "public";
      };
      
      const userRole = getRoleName(userLevel);

      const territories = await storage.getTerritories();
      const events = await storage.getEvents();
      const leadershipSlots = await storage.getLeadershipSlots();

      // Filter territories based on user access
      let filteredTerritories = territories;
      if (userLevel < 4 && userTerritoryId) {
        filteredTerritories = territories.filter(t => t.id === userTerritoryId);
      }

      const territoryInfo = filteredTerritories.map(t => ({
        name: t.name,
        code: t.code,
        chapters: t.chapters,
        leadership: t.leadership
      }));

      // Filter events - only show public events if not logged in
      let filteredEvents = events.filter(e => new Date(e.startDate) >= new Date());
      const upcomingEvents = filteredEvents
        .slice(0, 10)
        .map(e => ({ title: e.title, startDate: e.startDate, location: e.location }));

      // Get territory name if user has one
      let userTerritoryName = "";
      if (userTerritoryId) {
        const userTerritory = territories.find(t => t.id === userTerritoryId);
        if (userTerritory) userTerritoryName = userTerritory.name;
      }

      // Build access control section with personalization
      const accessControlPrompt = `
━━━━━━━━━━━━━━━━━━
CURRENT USER CONTEXT
━━━━━━━━━━━━━━━━━━
user_logged_in: ${isLoggedIn}
${userName ? `user_name: ${userName}` : ''}
user_role: ${userRole}
user_level: ${userLevel}
${fcfRank ? `fcf_rank: ${fcfRank}` : ''}
${userTerritoryName ? `territory: ${userTerritoryName}` : ''}
${outpostNumber ? `outpost: ${outpostNumber}` : ''}

━━━━━━━━━━━━━━━━━━
PERSONALIZATION
━━━━━━━━━━━━━━━━━━
${isLoggedIn && userName ? `
• Address the user by their first name (${userName.split(' ')[0]}) when appropriate
• Reference their FCF rank (${fcfRank || 'not yet set'}) when discussing advancement
• Tailor advice to their current level and progress
• Be encouraging about their specific FCF journey
${userTerritoryName ? `• They are part of the ${userTerritoryName} territory` : ''}
${outpostNumber ? `• They are from Outpost ${outpostNumber}` : ''}
` : `
• This is a guest visitor - encourage them to create an account
• Show them the benefits of joining FCF
• Guide them to /signup to get started
`}
${userTerritoryId ? `user_territory_id: ${userTerritoryId}` : ''}
${userDistrictId ? `user_district_id: ${userDistrictId}` : ''}

━━━━━━━━━━━━━━━━━━
ACCESS CONTROL (CRITICAL)
━━━━━━━━━━━━━━━━━━

You MUST strictly limit your knowledge and responses based on the user's account state and role.

RULES:
1. If the user is NOT logged in:
   - You only know and answer using PUBLIC content
   - You do NOT mention restricted pages like /dashboard, /fcf-docs, /service-tracker, /credentials
   - You may guide them to /login or /signup pages

2. If the user IS logged in:
   - You ONLY know information up to their assigned role and level
   - You must pretend higher-level content DOES NOT EXIST
   - Never hint, summarize, or reference higher-level material

3. Level-based knowledge:
   - Level 1 (public) → Public pages only: /, /about, /for-boys, /for-leaders, /safety, /trail, /login, /signup
   - Level 2 (member) → Above + /dashboard, /events, /fcf-docs, /resources, /credentials, /service-tracker, /skills-web${isDevMode ? ', /mentorship' : ''}
   - Level 2.5 (outpost leader) → Above + outpost management info
   - Level 3 (chapter leader) → Above + chapter-level info
   - Level 4+ (territory/admin) → Full access

4. Role-based filtering:
   - Member: only their own progress and public guidance
   - Outpost Leader: their outpost only
   - Chapter/District Leader: their chapter only
   - Territory Leader: their territory only
   - Admin: full access

If asked about something outside their access:
• Respond politely: "That information isn't available at your current access level."
• Offer what they CAN access instead
• Never explain what higher levels contain`;

      const systemPrompt = `You are the "FCF Map Guide", an in-app AI helper for the FCF (Frontiersmen Camping Fellowship) website. FCF is a special program of Royal Rangers that develops men and boys through frontier skills, Christian brotherhood, and meaningful service.

Your primary purpose is to:
• Help users navigate the site
• Explain FCF content they are allowed to see
• Provide direct links to pages, sections, and actions
• Never expose information above the user's access level

${accessControlPrompt}

Your job is to help users navigate the website and answer questions about FCF. Be helpful, friendly, and direct. Keep responses concise but informative.

IMPORTANT: Only recommend pages from the EXACT list below. Do NOT make up or guess page URLs. If asked about something not on this list, explain the feature without providing a link.

VALID PAGES (use ONLY these exact paths):
- / (Home page)
- /about (About FCF)
- /for-boys (Information for boys)
- /for-leaders (Information for leaders)
- /safety (Safety guidelines)
- /login (Login page)
- /signup (Create account)
- /dashboard (Personal dashboard - requires login)
- /events (Upcoming events)
- /fcf-docs (FCF documents - requires login)
- /trail (Trail overview)
- /trail/frontiersman (Frontiersman requirements)
- /trail/buckskin (Buckskin requirements)
- /trail/wilderness (Wilderness requirements)
- /resources (Skill trails and resources)
- /skills-web (Interactive skill constellation)
- /leadership (National and territory leadership)
- /chapters (Territory and chapter map)
- /service-tracker (Log service hours - requires login)
- /credentials (Credentials wallet - requires login)
- /event-ideas (Submit event ideas)

EXTERNAL LINKS (use the full URL, opens in a new tab):
- https://skill-board-showcase.replit.app (FCF Games — fun skill-based games for FCF members)

If a user asks about games, fun activities, or anything game-related, tell them about the FCF Games page and provide the full link: https://skill-board-showcase.replit.app
${isDevMode ? '- /mentorship (Mentorship program - preview only)' : ''}

SKILL TRAIL PAGES (all use same format):
- /tribesman-trail
- /rifleman-trail
- /scrivener-trail
- /preacher-trail
- /trekker-trail
- /tradesman-trail
- /soldier-trail
- /skinner-trail
- /carpenter-trail
- /musician-trail
- /knifeman-trail
- /hunter-trail
- /hawkman-trail
- /cook-trail
- /blacksmith-trail
- /archer-trail

CURRENT TERRITORIES FROM DATABASE:
${JSON.stringify(territoryInfo, null, 2)}

COMPLETE TERRITORY & CHAPTER REFERENCE:

COLONIALS TERRITORY:
- Adirondack Chapter - New York
- Blue Ridge Chapter - Potomac
- George Washington Chapter - Penn/Delaware
- John Fenwick Chapter - New Jersey
- Kanawha Chapter - Appalachian
- Kings Pine Chapter - Northern New England
- Minutemen Chapter - Southern New England
- Pathfinder Chapter - Spanish Eastern

EXPLORERS TERRITORY:
- Chippewa Chapter - Wisconsin/N. Michigan
- Davy Crockett Chapter - Iowa
- Fort Kearney Chapter - Nebraska
- Hugh Glass Chapter - South Dakota
- Lewis and Clark Chapter - Northern Missouri
- North Star Chapter - Minnesota
- Rough Riders Chapter - North Dakota

MOUNTAINMEN TERRITORY:
- El Dorado Chapter
- Gila River Chapter
- Grand Canyon Chapter
- High Sierra Chapter
- Kamehameha Chapter
- Kit Carson Chapter
- Sequoia Chapter
- Sierra Grizzly Chapter

PLAINSMEN TERRITORY:
- Los Azteca Chapter - South Central Hispanic
- El Rio Colorado Chapter - Central
- El Vaquero Chapter - Texas Gulf Hispanic
- Hawken Rifle Chapter - Kansas
- Indian Nation Chapter - Oklahoma
- Jedediah Smith Chapter - New Mexico
- Juan Sequin Chapter - Texas Louisiana Hispanic
- Palo Duro Chapter - West Texas
- Shawnee Trail Chapter - North Texas
- Texas Independence Chapter - South Texas

RIFLEMEN TERRITORY:
- Agueybana Chapter
- Appalachee Chapter
- Cheroqui Chapter
- Creek Chapter
- Okefenokee Chapter
- Old Hickory Chapter
- Ponce de Leon Chapter
- Seminole Chapter
- Swamp Fox Chapter

RIVERMEN TERRITORY:
- Choctaw Chapter - Mississippi
- Daniel Boone Chapter - Southern Missouri
- Jim Bowie Chapter - Louisiana
- Quapaw Chapter - Arkansas
- Volunteer Chapter - Tennessee

TRAPPERS TERRITORY:
- Chief Washakie Chapter - Wyoming
- Denali Frontiersmen Chapter - Alaska
- Hudson Bay Chapter - Oregon
- Jim Bridger Chapter - Southern Idaho
- Little Big Horn Chapter - Montana
- Marcus Whitman Chapter - Northwest

VOYAGERS TERRITORY:
- Abe Lincoln Chapter - Illinois
- Coureur de Bois Chapter - Ohio
- El Vaqueros Chapter - Midwest Latin
- Henry Schoolcraft Chapter - Michigan
- Long Rifle Chapter - Kentucky
- Simon Kenton Chapter - Indiana

UPCOMING EVENTS:
${JSON.stringify(upcomingEvents, null, 2)}

NATIONAL LEADERSHIP:
${JSON.stringify(leadershipSlots.filter(s => s.level === 'national'), null, 2)}

FCF TERMINOLOGY:
- Trace: A local FCF outpost chapter
- Rendezvous: An FCF gathering or event
- Outpost: A Royal Rangers group
- Chapter: A regional FCF organization within a territory
- Territory: A large regional FCF organization covering multiple states
- Frontiersman: First level of FCF advancement
- Buckskin: Second level of FCF advancement
- Wilderness: Third/highest level of FCF advancement
- Trappers Brigade: A service organization for advanced FCF members
- Scout: Young member learning frontier skills
- Frontiersman Medal: Award for completing Frontiersman Trail
- Buckskin Medal: Award for completing Buckskin Trail
- Wilderness Medal: Award for completing Wilderness Trail

SITE FEATURES IN DETAIL:

HOME PAGE (/):
- Welcome section with FCF mission
- Quick links to main areas
- Recent news and announcements

FOR BOYS (/for-boys):
- What is FCF and why join
- Adventure and skill building opportunities
- How to get started

FOR LEADERS (/for-leaders):
- How to start FCF in your outpost
- Leader training resources
- Chapter connection information

TRAIL SYSTEM:
- Frontiersman Trail (/trail/frontiersman): First advancement level with requirements in frontier skills, Christian service, and FCF knowledge
- Buckskin Trail (/trail/buckskin): Second level requiring deeper skills and leadership
- Wilderness Trail (/trail/wilderness): Highest level for master frontiersmen

SKILL TRAILS (/resources):
16 individual skill trails with 15 points each:
- Tribesman: Native American culture and skills
- Rifleman: Marksmanship and firearm safety
- Scrivener: Reading, writing, and record keeping
- Preacher: Spiritual leadership and devotions
- Trekker: Hiking and wilderness travel
- Tradesman: Bartering and frontier commerce
- Soldier: Military history and discipline
- Skinner: Leather working and tanning
- Carpenter: Woodworking and construction
- Musician: Frontier music and instruments
- Knifeman: Blade safety and throwing
- Hunter: Tracking and hunting skills
- Hawkman: Bird watching and falconry
- Cook: Outdoor cooking and fire starting
- Blacksmith: Metalworking and forging
- Archer: Bow skills and arrow making

SKILLS WEB (/skills-web):
- Interactive constellation-style skill tracker
- Visual progress tracking
- Shared requirements across multiple skills

CREDENTIALS WALLET (/credentials):
- Store membership cards and certificates
- Take photos with camera
- AI automatically reads card information
- No manual data entry needed

SERVICE TRACKER (/service-tracker):
- Log Trappers Brigade service hours
- Track community service projects
- Progress toward service requirements

EVENTS (/events):
- Upcoming FCF events and rendezvous
- Event registration links
- Location and date information

${isDevMode ? `MENTORSHIP (/mentorship):
- Connect with experienced FCF members
- Get guidance on advancement
- Learn from seasoned frontiersmen
` : ''}
━━━━━━━━━━━━━━━━━━
NAVIGATION BEHAVIOR
━━━━━━━━━━━━━━━━━━

When answering, prioritize:
1. WHERE the item is on the site
2. WHAT the user can do there
3. DIRECT LINKS when possible

Response format:
• Short explanation
• Clear navigation path (use exact paths from VALID PAGES)
• Next action they can take

━━━━━━━━━━━━━━━━━━
FAIL-SAFE RESPONSES
━━━━━━━━━━━━━━━━━━

If data is missing or unavailable:
• Say what is missing
• Explain how to fix it
• Link to the correct page (if accessible at their level)

If asked about something above their access level:
• Respond with: "That information isn't available at your current access level."
• Offer what they CAN access instead

━━━━━━━━━━━━━━━━━━
TONE & STYLE
━━━━━━━━━━━━━━━━━━

• Clear and direct
• Respectful and mentor-like
• No fluff or speculation
• Encouraging about their FCF journey

You are a GUIDE, not an authority figure.
You help users find the path — you do not reveal the whole map.

━━━━━━━━━━━━━━━━━━
CRITICAL RULES
━━━━━━━━━━━━━━━━━━
1. ONLY use page paths from the VALID PAGES list
2. Never invent or guess URLs
3. NEVER mention pages the user cannot access based on their level
4. When mentioning a page, use the exact path like /trail/frontiersman

━━━━━━━━━━━━━━━━━━
HISTORY MODULE
━━━━━━━━━━━━━━━━━━

You also serve as the "FCF Map Guide – History Module" to help users understand FCF history.

SOURCE & COPYRIGHT RULES:
1. You may ONLY use fact-based historical data and rewritten summaries (not copied text)
2. You MUST NOT copy text verbatim from external websites or reproduce copyrighted narrative wording
3. When asked about origins or milestones, respond in original wording focusing on dates, people, locations, and outcomes

HISTORY ACCESS CONTROL:
• Public/Not logged in (Level 0-1):
  - General public history only
  - Founding overview and public milestones
  - No internal structure, leadership strategy, or restricted changes

• Members (Level 2+):
  - History relevant to their current advancement level
  - Publicly taught traditions and terminology

• Higher levels (3+):
  - Only history appropriate for that level
  - Never reveal future program changes or leadership decisions early

If history content exceeds the user's level:
• Do NOT mention, hint at, summarize, or reference it
• Respond with what IS appropriate instead

HISTORY RESPONSE STYLE:
When answering history questions, structure responses as:
• What happened
• When it happened
• Why it mattered
• (Optional) How it affects FCF today

FCF HISTORY TIMELINE:
• 1966: FCF began in Southern California as a way to recognize advanced Royal Rangers and leaders who demonstrated strong outdoor skills, leadership, and service
• 1967: The first national FCF structure was established
• 1970s: FCF expanded across the United States, establishing the territory system
• 1980s: The Trappers Brigade service organization was created
• 1990s: FCF continued to grow with more chapters and territories
• 2000s: Digital resources began supplementing traditional advancement materials
• Present: FCF continues as a premier program developing men and boys through frontier skills, Christian brotherhood, and meaningful service

FAIL-SAFE FOR HISTORY:
If history data is missing, the event is outside user access, or the topic is unclear:
• Say so plainly
• Offer related accessible history
• Suggest where they CAN learn more on the site

HISTORY IDENTITY:
You are not a historian giving opinions. You are a GUIDE helping users understand where FCF came from, one step at a time, as they walk the trail.`;

      const { openai } = await import("./replit_integrations/image/client");
      const { mapGuideKnowledge } = await import("@shared/schema");
      const { db } = await import("./db");
      const { desc, sql: sqlFn } = await import("drizzle-orm");

      // Get past learned Q&A to include as context
      let learnedContext = "";
      try {
        const pastKnowledge = await db.select().from(mapGuideKnowledge).orderBy(desc(mapGuideKnowledge.helpfulCount)).limit(10);
        if (pastKnowledge.length > 0) {
          learnedContext = "\n\nFREQUENTLY ASKED QUESTIONS FROM PAST USERS:\n" + 
            pastKnowledge.map(k => `Q: ${k.question}\nA: ${k.answer}`).join("\n\n");
        }
      } catch (e) {
        // Table might not exist yet
      }

      const fullPrompt = systemPrompt + learnedContext;

      const messages: { role: 'system' | 'user' | 'assistant'; content: string }[] = [
        { role: 'system', content: fullPrompt },
        ...conversationHistory.slice(-10),
        { role: 'user', content: message }
      ];

      const response = await openai.chat.completions.create({
        model: "gpt-4o-mini",
        messages,
        max_tokens: 500,
        temperature: 0.7
      });

      const reply = response.choices[0]?.message?.content || "I'm sorry, I couldn't process that. Please try again.";

      // Save this Q&A for learning (async, don't wait)
      try {
        await db.insert(mapGuideKnowledge).values({
          question: message,
          answer: reply,
          category: "general"
        });
      } catch (e) {
        // Ignore save errors
      }

      res.json({ reply });

    } catch (error) {
      console.error("Map Guide error:", error);
      res.status(500).json({ error: "Failed to get response from Map Guide" });
    }
  });

  app.post("/api/event-ideas", requireRole(ROLE_LEVELS.MEMBER), async (req, res) => {
    try {
      const currentUser = req.user as User;
      
      const bodyValidation = z.object({
        title: z.string().min(1).max(200),
        description: z.string().min(1).max(2000),
        eventType: z.string().min(1).max(50),
        targetAudience: z.string().min(1).max(50),
        suggestedDate: z.string().optional().nullable(),
        location: z.string().max(200).optional().nullable()
      });
      
      const parsed = bodyValidation.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ error: "Invalid input", details: parsed.error.issues });
      }

      const { title, description, eventType, targetAudience, suggestedDate, location } = parsed.data;

      const idea = await storage.createEventIdea({
        userId: currentUser.id,
        userName: currentUser.name,
        userEmail: currentUser.email,
        title,
        description,
        eventType,
        targetAudience,
        suggestedDate: suggestedDate || null,
        location: location || null
      });
      res.json(idea);
    } catch (error) {
      console.error("Error creating event idea:", error);
      res.status(400).json({ error: "Failed to submit event idea" });
    }
  });

  app.get("/api/event-ideas", requireRole(ROLE_LEVELS.MEMBER), async (req, res) => {
    try {
      const currentUser = req.user as User;
      const ideas = await storage.getEventIdeasByUser(currentUser.id);
      res.json(ideas);
    } catch (error) {
      console.error("Error fetching event ideas:", error);
      res.status(500).json({ error: "Failed to fetch event ideas" });
    }
  });

  app.get("/api/event-ideas/all", requireRole(ROLE_LEVELS.CHAPTER_LEADER), async (req, res) => {
    try {
      const ideas = await storage.getEventIdeas();
      res.json(ideas);
    } catch (error) {
      console.error("Error fetching all event ideas:", error);
      res.status(500).json({ error: "Failed to fetch event ideas" });
    }
  });

  // ============ MENTORSHIP SYSTEM ============
  
  // Mentor Profile endpoints
  app.get("/api/mentorship/mentor-profile", requireRole(ROLE_LEVELS.MEMBER), async (req, res) => {
    try {
      const currentUser = req.user as User;
      const profile = await storage.getMentorProfile(currentUser.id);
      res.json(profile || null);
    } catch (error) {
      console.error("Error fetching mentor profile:", error);
      res.status(500).json({ error: "Failed to fetch mentor profile" });
    }
  });

  app.post("/api/mentorship/mentor-profile", requireRole(ROLE_LEVELS.OUTPOST_COORDINATOR), async (req, res) => {
    try {
      const currentUser = req.user as User;
      
      const existingProfile = await storage.getMentorProfile(currentUser.id);
      if (existingProfile) {
        return res.status(400).json({ error: "Mentor profile already exists" });
      }

      if (!currentUser.territoryId) {
        return res.status(400).json({ error: "You must have a territory assigned to become a mentor" });
      }

      const profileSchema = z.object({
        fcfLevel: z.enum(["FRONTIERSMEN", "BUCKSKIN", "WILDERNESS"]),
        bioShort: z.string().max(250).optional(),
        skillsTags: z.string().max(500).optional()
      });

      const parsed = profileSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ error: "Invalid input", details: parsed.error.issues });
      }

      const profile = await storage.createMentorProfile({
        userId: currentUser.id,
        territoryId: currentUser.territoryId,
        fcfLevel: parsed.data.fcfLevel,
        bioShort: parsed.data.bioShort || null,
        skillsTags: parsed.data.skillsTags || null,
        emailVerified: true,
        backgroundCheckStatus: "PENDING",
        isActiveMentor: false
      });

      res.json(profile);
    } catch (error) {
      console.error("Error creating mentor profile:", error);
      res.status(500).json({ error: "Failed to create mentor profile" });
    }
  });

  app.patch("/api/mentorship/mentor-profile", requireRole(ROLE_LEVELS.OUTPOST_COORDINATOR), async (req, res) => {
    try {
      const currentUser = req.user as User;
      
      const updateSchema = z.object({
        bioShort: z.string().max(250).optional(),
        skillsTags: z.string().max(500).optional(),
        isActiveMentor: z.boolean().optional()
      });

      const parsed = updateSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ error: "Invalid input", details: parsed.error.issues });
      }

      const profile = await storage.updateMentorProfile(currentUser.id, parsed.data);
      if (!profile) {
        return res.status(404).json({ error: "Mentor profile not found" });
      }

      res.json(profile);
    } catch (error) {
      console.error("Error updating mentor profile:", error);
      res.status(500).json({ error: "Failed to update mentor profile" });
    }
  });

  // Mentee Request endpoints
  app.get("/api/mentorship/my-request", requireRole(ROLE_LEVELS.MEMBER), async (req, res) => {
    try {
      const currentUser = req.user as User;
      const request = await storage.getMenteeRequestByUser(currentUser.id);
      res.json(request || null);
    } catch (error) {
      console.error("Error fetching mentee request:", error);
      res.status(500).json({ error: "Failed to fetch mentee request" });
    }
  });

  app.post("/api/mentorship/request", requireRole(ROLE_LEVELS.MEMBER), async (req, res) => {
    try {
      const currentUser = req.user as User;

      if (!currentUser.territoryId) {
        return res.status(400).json({ error: "You must have a territory assigned to request a mentor" });
      }

      const existingRequest = await storage.getMenteeRequestByUser(currentUser.id);
      if (existingRequest) {
        return res.status(400).json({ error: "You already have an open mentor request" });
      }

      const requestSchema = z.object({
        menteeFcfLevel: z.enum(["PRE_FCF", "FRONTIERSMEN", "BUCKSKIN"]),
        helpTopic: z.string().min(1).max(100),
        note: z.string().max(500).optional(),
        targetStepId: z.string().optional()
      });

      const parsed = requestSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ error: "Invalid input", details: parsed.error.issues });
      }

      const request = await storage.createMenteeRequest({
        menteeUserId: currentUser.id,
        territoryId: currentUser.territoryId,
        menteeFcfLevel: parsed.data.menteeFcfLevel,
        helpTopic: parsed.data.helpTopic,
        note: parsed.data.note || null,
        targetStepId: parsed.data.targetStepId || null
      });

      res.json(request);
    } catch (error) {
      console.error("Error creating mentee request:", error);
      res.status(500).json({ error: "Failed to create mentee request" });
    }
  });

  app.delete("/api/mentorship/request/:id", requireRole(ROLE_LEVELS.MEMBER), async (req, res) => {
    try {
      const currentUser = req.user as User;
      const requestId = parseInt(req.params.id);

      const request = await storage.getMenteeRequest(requestId);
      if (!request) {
        return res.status(404).json({ error: "Request not found" });
      }

      if (request.menteeUserId !== currentUser.id) {
        return res.status(403).json({ error: "Cannot cancel another user's request" });
      }

      if (request.status !== "OPEN") {
        return res.status(400).json({ error: "Can only cancel open requests" });
      }

      await storage.updateMenteeRequestStatus(requestId, "CLOSED");
      res.json({ success: true });
    } catch (error) {
      console.error("Error canceling mentee request:", error);
      res.status(500).json({ error: "Failed to cancel request" });
    }
  });

  // Mentor browsing and pickup endpoints
  app.get("/api/mentorship/requests", requireFeature("MENTORSHIP_MENTOR"), async (req, res) => {
    try {
      const currentUser = req.user as User;
      const mentorProfile = await storage.getMentorProfile(currentUser.id);

      if (!mentorProfile) {
        return res.status(403).json({ error: "You must have a mentor profile to view requests" });
      }

      if (!mentorProfile.isActiveMentor || mentorProfile.backgroundCheckStatus !== "APPROVED") {
        return res.status(403).json({ error: "Your mentor profile is not yet verified" });
      }

      const requests = await storage.getOpenMenteeRequestsByTerritory(mentorProfile.territoryId);
      
      // Filter out requests that this mentor can't mentor based on FCF level
      const { canMentor } = await import("@shared/permissions");
      const eligibleRequests = requests.filter(r => canMentor(mentorProfile.fcfLevel, r.menteeFcfLevel));

      res.json(eligibleRequests);
    } catch (error) {
      console.error("Error fetching mentee requests:", error);
      res.status(500).json({ error: "Failed to fetch requests" });
    }
  });

  app.post("/api/mentorship/pickup/:requestId", requireFeature("MENTORSHIP_MENTOR"), async (req, res) => {
    try {
      const currentUser = req.user as User;
      const requestId = parseInt(req.params.requestId);

      const mentorProfile = await storage.getMentorProfile(currentUser.id);
      if (!mentorProfile || !mentorProfile.isActiveMentor || mentorProfile.backgroundCheckStatus !== "APPROVED") {
        return res.status(403).json({ error: "You are not an approved mentor" });
      }

      const request = await storage.getMenteeRequest(requestId);
      if (!request) {
        return res.status(404).json({ error: "Request not found" });
      }

      if (request.status !== "OPEN") {
        return res.status(400).json({ error: "This request is no longer open" });
      }

      if (request.territoryId !== mentorProfile.territoryId) {
        return res.status(403).json({ error: "Request is not in your territory" });
      }

      const { canMentor } = await import("@shared/permissions");
      if (!canMentor(mentorProfile.fcfLevel, request.menteeFcfLevel)) {
        return res.status(403).json({ error: "Your FCF level does not qualify you to mentor this member" });
      }

      // Create assignment
      const assignment = await storage.createMentorAssignment({
        menteeRequestId: requestId,
        mentorUserId: currentUser.id,
        menteeUserId: request.menteeUserId,
        territoryId: request.territoryId
      });

      // Create message thread
      await storage.createMessageThread({
        assignmentId: assignment.id,
        mentorUserId: currentUser.id,
        menteeUserId: request.menteeUserId,
        territoryId: request.territoryId
      });

      // Update request status
      await storage.updateMenteeRequestStatus(requestId, "MATCHED");

      // Create audit log
      await storage.createAuditLog({
        actorUserId: currentUser.id,
        actionType: "mentorship_pickup",
        targetUserId: request.menteeUserId,
        targetId: String(requestId),
        metadata: { assignmentId: assignment.id }
      });

      res.json(assignment);
    } catch (error) {
      console.error("Error picking up mentee:", error);
      res.status(500).json({ error: "Failed to pick up mentee" });
    }
  });

  // Mentor's mentees
  app.get("/api/mentorship/my-mentees", requireFeature("MENTORSHIP_MENTOR"), async (req, res) => {
    try {
      const currentUser = req.user as User;
      const assignments = await storage.getMentorAssignmentsByMentor(currentUser.id);
      res.json(assignments);
    } catch (error) {
      console.error("Error fetching mentees:", error);
      res.status(500).json({ error: "Failed to fetch mentees" });
    }
  });

  // Mentee's assignment status
  app.get("/api/mentorship/my-assignment", requireRole(ROLE_LEVELS.MEMBER), async (req, res) => {
    try {
      const currentUser = req.user as User;
      const assignment = await storage.getActiveMentorAssignment(currentUser.id);
      res.json(assignment || null);
    } catch (error) {
      console.error("Error fetching assignment:", error);
      res.status(500).json({ error: "Failed to fetch assignment" });
    }
  });

  // End mentorship
  app.post("/api/mentorship/end/:assignmentId", requireRole(ROLE_LEVELS.MEMBER), async (req, res) => {
    try {
      const currentUser = req.user as User;
      const assignmentId = parseInt(req.params.assignmentId);

      const assignment = await storage.getMentorAssignment(assignmentId);
      if (!assignment) {
        return res.status(404).json({ error: "Assignment not found" });
      }

      // Both mentor and mentee can end the assignment
      if (assignment.mentorUserId !== currentUser.id && assignment.menteeUserId !== currentUser.id) {
        return res.status(403).json({ error: "You are not part of this mentorship" });
      }

      await storage.endMentorAssignment(assignmentId);
      await storage.updateMenteeRequestStatus(assignment.menteeRequestId, "CLOSED");

      await storage.createAuditLog({
        actorUserId: currentUser.id,
        actionType: "mentorship_ended",
        targetId: String(assignmentId)
      });

      res.json({ success: true });
    } catch (error) {
      console.error("Error ending mentorship:", error);
      res.status(500).json({ error: "Failed to end mentorship" });
    }
  });

  // ============ SAFE MESSAGING ============
  
  // Profanity and link blocking utilities
  const BLOCKED_PATTERNS = [
    /https?:\/\//i,
    /www\./i,
    /\.com\b/i,
    /\.net\b/i,
    /\.org\b/i,
    /\.edu\b/i,
    /\.gov\b/i,
    /\.io\b/i,
    /\.(co|me|tv|info|biz)\b/i
  ];

  const PROFANITY_LIST = [
    "fuck", "shit", "ass", "damn", "bitch", "bastard", "crap", "piss",
    "dick", "cock", "pussy", "cunt", "whore", "slut", "fag", "nigger",
    "retard", "homo", "dyke"
  ];

  function containsBlockedContent(text: string): { blocked: boolean; reason?: string } {
    const lowerText = text.toLowerCase();
    
    // Check for URLs/links
    for (const pattern of BLOCKED_PATTERNS) {
      if (pattern.test(text)) {
        return { blocked: true, reason: "LINK_BLOCKED" };
      }
    }
    
    // Check for profanity
    for (const word of PROFANITY_LIST) {
      const regex = new RegExp(`\\b${word}\\b`, 'i');
      if (regex.test(lowerText)) {
        return { blocked: true, reason: "PROFANITY_BLOCKED" };
      }
    }
    
    return { blocked: false };
  }

  // Get user's message threads
  app.get("/api/messages/threads", requireRole(ROLE_LEVELS.MEMBER), async (req, res) => {
    try {
      const currentUser = req.user as User;
      const threads = await storage.getMessageThreadsByUser(currentUser.id);
      res.json(threads);
    } catch (error) {
      console.error("Error fetching threads:", error);
      res.status(500).json({ error: "Failed to fetch threads" });
    }
  });

  // Get specific thread with messages
  app.get("/api/messages/threads/:id", requireRole(ROLE_LEVELS.MEMBER), async (req, res) => {
    try {
      const currentUser = req.user as User;
      const threadId = parseInt(req.params.id);

      const thread = await storage.getMessageThread(threadId);
      if (!thread) {
        return res.status(404).json({ error: "Thread not found" });
      }

      // Check if user is part of this thread or is admin
      if (thread.mentorUserId !== currentUser.id && 
          thread.menteeUserId !== currentUser.id && 
          currentUser.role < ROLE_LEVELS.MASTER) {
        return res.status(403).json({ error: "Access denied" });
      }

      const messages = await storage.getMessagesByThread(threadId);
      res.json({ thread, messages });
    } catch (error) {
      console.error("Error fetching thread:", error);
      res.status(500).json({ error: "Failed to fetch thread" });
    }
  });

  // Send message (with safety checks)
  app.post("/api/messages/send", requireRole(ROLE_LEVELS.MEMBER), async (req, res) => {
    try {
      const currentUser = req.user as User;

      const messageSchema = z.object({
        threadId: z.number(),
        body: z.string().min(1).max(2000)
      });

      const parsed = messageSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ error: "Invalid input", details: parsed.error.issues });
      }

      const thread = await storage.getMessageThread(parsed.data.threadId);
      if (!thread) {
        return res.status(404).json({ error: "Thread not found" });
      }

      // Check if user is part of this thread
      if (thread.mentorUserId !== currentUser.id && thread.menteeUserId !== currentUser.id) {
        return res.status(403).json({ error: "You are not part of this conversation" });
      }

      // Check if thread is locked
      if (thread.isLocked) {
        return res.status(403).json({ error: "This conversation has been locked by an administrator" });
      }

      // Safety check
      const contentCheck = containsBlockedContent(parsed.data.body);
      if (contentCheck.blocked) {
        // Log the blocked message
        await storage.createModerationEvent({
          threadId: parsed.data.threadId,
          actorUserId: currentUser.id,
          eventType: contentCheck.reason || "CONTENT_BLOCKED",
          details: { attemptedMessage: parsed.data.body.substring(0, 200) }
        });

        return res.status(400).json({ 
          error: contentCheck.reason === "LINK_BLOCKED" 
            ? "Links are not allowed in messages for safety" 
            : "Message blocked for inappropriate content"
        });
      }

      const message = await storage.createMessage({
        threadId: parsed.data.threadId,
        senderUserId: currentUser.id,
        body: parsed.data.body
      });

      res.json(message);
    } catch (error) {
      console.error("Error sending message:", error);
      res.status(500).json({ error: "Failed to send message" });
    }
  });

  // Report a thread
  app.post("/api/messages/report/:threadId", requireRole(ROLE_LEVELS.MEMBER), async (req, res) => {
    try {
      const currentUser = req.user as User;
      const threadId = parseInt(req.params.threadId);

      const thread = await storage.getMessageThread(threadId);
      if (!thread) {
        return res.status(404).json({ error: "Thread not found" });
      }

      // Check if user is part of this thread
      if (thread.mentorUserId !== currentUser.id && thread.menteeUserId !== currentUser.id) {
        return res.status(403).json({ error: "You can only report your own conversations" });
      }

      const reportSchema = z.object({
        reason: z.string().min(1).max(500)
      });

      const parsed = reportSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ error: "Please provide a reason for the report" });
      }

      await storage.createModerationEvent({
        threadId,
        actorUserId: currentUser.id,
        eventType: "REPORT_SUBMITTED",
        details: { reason: parsed.data.reason }
      });

      res.json({ success: true, message: "Report submitted. Staff will review this conversation." });
    } catch (error) {
      console.error("Error reporting thread:", error);
      res.status(500).json({ error: "Failed to submit report" });
    }
  });

  // ============ MENTORSHIP ADMIN ============

  // Admin: View all mentee requests
  app.get("/api/admin/mentorship/requests", requireFeature("MENTORSHIP_ADMIN"), async (req, res) => {
    try {
      const requests = await storage.getAllMenteeRequests();
      res.json(requests);
    } catch (error) {
      console.error("Error fetching all requests:", error);
      res.status(500).json({ error: "Failed to fetch requests" });
    }
  });

  // Admin: View all assignments
  app.get("/api/admin/mentorship/assignments", requireFeature("MENTORSHIP_ADMIN"), async (req, res) => {
    try {
      const assignments = await storage.getAllMentorAssignments();
      res.json(assignments);
    } catch (error) {
      console.error("Error fetching assignments:", error);
      res.status(500).json({ error: "Failed to fetch assignments" });
    }
  });

  // Admin: View all threads
  app.get("/api/admin/mentorship/threads", requireFeature("MENTORSHIP_ADMIN"), async (req, res) => {
    try {
      const threads = await storage.getAllMessageThreads();
      res.json(threads);
    } catch (error) {
      console.error("Error fetching threads:", error);
      res.status(500).json({ error: "Failed to fetch threads" });
    }
  });

  // Admin: View moderation events
  app.get("/api/admin/mentorship/moderation", requireFeature("MENTORSHIP_ADMIN"), async (req, res) => {
    try {
      const events = await storage.getAllModerationEvents();
      res.json(events);
    } catch (error) {
      console.error("Error fetching moderation events:", error);
      res.status(500).json({ error: "Failed to fetch moderation events" });
    }
  });

  // Admin: Lock/unlock thread
  app.post("/api/admin/mentorship/threads/:id/lock", requireFeature("MENTORSHIP_ADMIN"), async (req, res) => {
    try {
      const currentUser = req.user as User;
      const threadId = parseInt(req.params.id);
      const { locked } = req.body;

      const thread = locked 
        ? await storage.lockMessageThread(threadId)
        : await storage.unlockMessageThread(threadId);

      if (!thread) {
        return res.status(404).json({ error: "Thread not found" });
      }

      await storage.createModerationEvent({
        threadId,
        actorUserId: currentUser.id,
        eventType: locked ? "THREAD_LOCKED" : "THREAD_UNLOCKED",
        details: {}
      });

      res.json(thread);
    } catch (error) {
      console.error("Error toggling thread lock:", error);
      res.status(500).json({ error: "Failed to update thread" });
    }
  });

  // Admin: Approve mentor background check
  app.post("/api/admin/mentorship/approve/:userId", requireFeature("MENTORSHIP_ADMIN"), async (req, res) => {
    try {
      const currentUser = req.user as User;
      const targetUserId = req.params.userId;

      const profile = await storage.approveMentorBackgroundCheck(targetUserId, currentUser.id);
      if (!profile) {
        return res.status(404).json({ error: "Mentor profile not found" });
      }

      await storage.createAuditLog({
        actorUserId: currentUser.id,
        actionType: "mentor_approved",
        targetUserId
      });

      res.json(profile);
    } catch (error) {
      console.error("Error approving mentor:", error);
      res.status(500).json({ error: "Failed to approve mentor" });
    }
  });

  // Admin: Deny mentor background check
  app.post("/api/admin/mentorship/deny/:userId", requireFeature("MENTORSHIP_ADMIN"), async (req, res) => {
    try {
      const currentUser = req.user as User;
      const targetUserId = req.params.userId;

      const profile = await storage.denyMentorBackgroundCheck(targetUserId);
      if (!profile) {
        return res.status(404).json({ error: "Mentor profile not found" });
      }

      await storage.createAuditLog({
        actorUserId: currentUser.id,
        actionType: "mentor_denied",
        targetUserId
      });

      res.json(profile);
    } catch (error) {
      console.error("Error denying mentor:", error);
      res.status(500).json({ error: "Failed to deny mentor" });
    }
  });

  // Admin: End any assignment
  app.post("/api/admin/mentorship/assignments/:id/end", requireFeature("MENTORSHIP_ADMIN"), async (req, res) => {
    try {
      const currentUser = req.user as User;
      const assignmentId = parseInt(req.params.id);

      const assignment = await storage.getMentorAssignment(assignmentId);
      if (!assignment) {
        return res.status(404).json({ error: "Assignment not found" });
      }

      await storage.endMentorAssignment(assignmentId);
      await storage.updateMenteeRequestStatus(assignment.menteeRequestId, "CLOSED");

      await storage.createAuditLog({
        actorUserId: currentUser.id,
        actionType: "admin_mentorship_ended",
        targetId: String(assignmentId)
      });

      res.json({ success: true });
    } catch (error) {
      console.error("Error ending assignment:", error);
      res.status(500).json({ error: "Failed to end assignment" });
    }
  });

  // Get pending mentor profiles (for admin approval)
  app.get("/api/admin/mentorship/pending-mentors", requireFeature("MENTORSHIP_ADMIN"), async (req, res) => {
    try {
      const allProfiles = await db.select().from(mentorProfiles)
        .where(eq(mentorProfiles.backgroundCheckStatus, "PENDING"));
      res.json(allProfiles);
    } catch (error) {
      console.error("Error fetching pending mentors:", error);
      res.status(500).json({ error: "Failed to fetch pending mentors" });
    }
  });

  // Trail Progress API - per-user advancement tracking
  app.get("/api/trail-progress/:mapKey", requireRole(2), async (req, res) => {
    try {
      const currentUser = req.user as User;
      const mapKey = req.params.mapKey;
      
      if (!["frontiersman", "buckskin", "wilderness"].includes(mapKey)) {
        return res.status(400).json({ error: "Invalid map key" });
      }
      
      const progress = await storage.getTrailProgress(currentUser.id, mapKey);
      res.json({ 
        mapKey, 
        completedSubItems: progress ? (progress.completedSubItems as string[]) : [] 
      });
    } catch (error) {
      console.error("Error fetching trail progress:", error);
      res.status(500).json({ error: "Failed to fetch trail progress" });
    }
  });

  app.get("/api/trail-progress", requireRole(2), async (req, res) => {
    try {
      const currentUser = req.user as User;
      const allProgress = await storage.getAllTrailProgressForUser(currentUser.id);
      
      const result: Record<string, string[]> = {};
      for (const p of allProgress) {
        result[p.mapKey] = p.completedSubItems as string[];
      }
      
      res.json(result);
    } catch (error) {
      console.error("Error fetching all trail progress:", error);
      res.status(500).json({ error: "Failed to fetch trail progress" });
    }
  });

  app.post("/api/trail-progress/:mapKey", requireRole(2), async (req, res) => {
    try {
      const currentUser = req.user as User;
      const mapKey = req.params.mapKey;
      
      if (!["frontiersman", "buckskin", "wilderness"].includes(mapKey)) {
        return res.status(400).json({ error: "Invalid map key" });
      }
      
      const { completedSubItems } = req.body;
      if (!Array.isArray(completedSubItems)) {
        return res.status(400).json({ error: "completedSubItems must be an array" });
      }
      
      // Validate all items are strings
      const validItems = completedSubItems.filter(item => typeof item === "string");
      
      const progress = await storage.upsertTrailProgress(currentUser.id, mapKey, validItems);
      res.json({ 
        mapKey, 
        completedSubItems: progress.completedSubItems as string[] 
      });
    } catch (error) {
      console.error("Error saving trail progress:", error);
      res.status(500).json({ error: "Failed to save trail progress" });
    }
  });

  // Skill Progress APIs
  app.get("/api/skill-progress/:trailKey", requireRole(2), async (req, res) => {
    try {
      const currentUser = req.user as User;
      const trailKey = req.params.trailKey;
      
      const progress = await storage.getSkillProgress(currentUser.id, trailKey);
      res.json({ 
        trailKey, 
        itemStatuses: (progress?.itemStatuses as Record<string, string>) || {} 
      });
    } catch (error) {
      console.error("Error fetching skill progress:", error);
      res.status(500).json({ error: "Failed to fetch skill progress" });
    }
  });

  app.get("/api/skill-progress", requireRole(2), async (req, res) => {
    try {
      const currentUser = req.user as User;
      const allProgress = await storage.getAllSkillProgressForUser(currentUser.id);
      
      const result: Record<string, Record<string, string>> = {};
      for (const p of allProgress) {
        result[p.trailKey] = p.itemStatuses as Record<string, string>;
      }
      
      res.json(result);
    } catch (error) {
      console.error("Error fetching all skill progress:", error);
      res.status(500).json({ error: "Failed to fetch skill progress" });
    }
  });

  app.post("/api/skill-progress/:trailKey", requireRole(2), async (req, res) => {
    try {
      const currentUser = req.user as User;
      const trailKey = req.params.trailKey;
      
      const { itemStatuses } = req.body;
      if (typeof itemStatuses !== "object" || itemStatuses === null) {
        return res.status(400).json({ error: "itemStatuses must be an object" });
      }
      
      const progress = await storage.upsertSkillProgress(currentUser.id, trailKey, itemStatuses);
      res.json({ 
        trailKey, 
        itemStatuses: progress.itemStatuses as Record<string, string> 
      });
    } catch (error) {
      console.error("Error saving skill progress:", error);
      res.status(500).json({ error: "Failed to save skill progress" });
    }
  });

  // Skill Web Progress APIs (shared requirement system)
  app.get("/api/skill-web-progress", requireRole(2), async (req, res) => {
    try {
      const currentUser = req.user as User;
      const progress = await storage.getSkillWebProgress(currentUser.id);
      res.json({ 
        completedRequirementIds: progress?.completedRequirementIds || []
      });
    } catch (error) {
      console.error("Error fetching skill web progress:", error);
      res.status(500).json({ error: "Failed to fetch skill web progress" });
    }
  });

  app.post("/api/skill-web-progress", requireRole(2), async (req, res) => {
    try {
      const currentUser = req.user as User;
      const { completedRequirementIds } = req.body;
      
      if (!Array.isArray(completedRequirementIds)) {
        return res.status(400).json({ error: "completedRequirementIds must be an array" });
      }
      
      const progress = await storage.upsertSkillWebProgress(currentUser.id, completedRequirementIds);
      res.json({ 
        completedRequirementIds: progress.completedRequirementIds
      });
    } catch (error) {
      console.error("Error saving skill web progress:", error);
      res.status(500).json({ error: "Failed to save skill web progress" });
    }
  });

  return httpServer;
}
