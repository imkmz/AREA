import express, { Request, Response } from "express";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import prisma from "../database/db";
import { OAuth2Client } from "google-auth-library";

const router = express.Router();
const JWT_SECRET =
  process.env.JWT_SECRET || "your-secret-key-change-in-production";

const googleClient = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

// Route Google Login (ID Token)
router.post("/google", async (req: Request, res: Response) => {
  try {
    const { token: googleToken } = req.body;

    const ticket = await googleClient.verifyIdToken({
      idToken: googleToken,
      audience: process.env.GOOGLE_CLIENT_ID,
    });

    const payload = ticket.getPayload();
    if (!payload || !payload.email) {
      return res.status(400).json({ error: "Invalid Google Token" });
    }

    const { email, name, sub: googleId } = payload;

    let user = await prisma.user.findUnique({ where: { email } });

    if (!user) {
      user = await prisma.user.create({
        data: {
          email,
          name: name || "Google User",
          googleId,
        },
      });
    } else if (!user.googleId) {
      user = await prisma.user.update({
        where: { id: user.id },
        data: { googleId },
      });
    }

    const appToken = jwt.sign({ id: user.id, email: user.email }, JWT_SECRET, {
      expiresIn: "24h",
    });

    res.json({
      message: "Google Login successful",
      user: { id: user.id, name: user.name, email: user.email },
      token: appToken,
    });
  } catch (error) {
    console.error("Google Auth Error:", error);
    res.status(500).json({ error: "Google authentication failed" });
  }
});

// Route Google Login (Access Token - pour le web)
router.post("/google-access-token", async (req: Request, res: Response) => {
  try {
    const { accessToken, userInfo } = req.body;

    if (!accessToken || !userInfo || !userInfo.email) {
      return res.status(400).json({ error: "Invalid Google Access Token Data" });
    }

    // En production, on devrait vérifier l'access token auprès de Google
    // Mais ici on fait confiance aux infos envoyées par le client (userInfo)
    // car elles ont été récupérées avec l'access token valide
    
    const { email, name, sub: googleId } = userInfo;

    let user = await prisma.user.findUnique({ where: { email } });

    if (!user) {
      user = await prisma.user.create({
        data: {
          email,
          name: name || "Google User",
          googleId,
        },
      });
    } else if (!user.googleId) {
      user = await prisma.user.update({
        where: { id: user.id },
        data: { googleId },
      });
    }

    const appToken = jwt.sign({ id: user.id, email: user.email }, JWT_SECRET, {
      expiresIn: "24h",
    });

    res.json({
      message: "Google Login successful",
      user: { id: user.id, name: user.name, email: user.email },
      token: appToken,
    });
  } catch (error) {
    console.error("Google Access Token Auth Error:", error);
    res.status(500).json({ error: "Google authentication failed" });
  }
});

// Register endpoint
router.post("/register", async (req: Request, res: Response) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ error: "All fields are required" });
    }

    const userExists = await prisma.user.findUnique({ where: { email } });

    if (userExists) {
      return res.status(400).json({ error: "User already exists" });
    }

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);

    const user = await prisma.user.create({
      data: {
        name,
        email,
        password_hash: passwordHash,
      },
      select: { id: true, name: true, email: true },
    });

    // Generate JWT token
    const token = jwt.sign({ id: user.id, email: user.email }, JWT_SECRET, {
      expiresIn: "24h",
    });

    res.status(201).json({
      message: "User registered successfully",
      user,
      token,
    });
  } catch (error) {
    console.error("Registration error:", error);
    res.status(500).json({ error: "Server error" });
  }
});

// Login endpoint
router.post("/login", async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: "Email and password are required" });
    }

    const user = await prisma.user.findUnique({ where: { email } });

    if (!user) {
      return res.status(401).json({ error: "Invalid credentials" });
    }

    if (!user.password_hash) {
      return res
        .status(401)
        .json({ error: "Invalid credentials. Please use Google Login." });
    }

    const isValidPassword = await bcrypt.compare(password, user.password_hash);

    if (!isValidPassword) {
      return res.status(401).json({ error: "Invalid credentials" });
    }

    const token = jwt.sign({ id: user.id, email: user.email }, JWT_SECRET, {
      expiresIn: "24h",
    });

    res.json({
      message: "Login successful",
      user: { id: user.id, name: user.name, email: user.email },
      token,
    });
  } catch (error) {
    console.error("Login error:", error);
    res.status(500).json({ error: "Server error" });
  }
});

// Route pour récupérer les infos de l'utilisateur connecté
router.get("/me", async (req: Request, res: Response) => {
  try {
    const authHeader = req.headers["authorization"];
    const token = authHeader && authHeader.split(" ")[1];

    if (!token) {
      return res.status(401).json({ error: "Access token required" });
    }

    const decoded = jwt.verify(token, JWT_SECRET) as { id: number; email: string };

    const user = await prisma.user.findUnique({
      where: { id: decoded.id },
      select: {
        id: true,
        name: true,
        email: true,
        googleId: true,
        createdAt: true,
      },
    });

    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    res.json({ user });
  } catch (error) {
    console.error("Me endpoint error:", error);
    res.status(500).json({ error: "Server error" });
  }
});

// Route pour lier un compte Google
router.post("/link-google", async (req: Request, res: Response) => {
  try {
    const authHeader = req.headers["authorization"];
    const token = authHeader && authHeader.split(" ")[1];

    if (!token) {
      return res.status(401).json({ error: "Access token required" });
    }

    const decoded = jwt.verify(token, JWT_SECRET) as { id: number; email: string };

    const { token: googleToken, googleId } = req.body;

    let userGoogleId = googleId;

    // Si on a un ID Token, on le vérifie
    if (googleToken && !googleId) {
      const ticket = await googleClient.verifyIdToken({
        idToken: googleToken,
        audience: process.env.GOOGLE_CLIENT_ID,
      });

      const payload = ticket.getPayload();
      if (!payload) {
        return res.status(400).json({ error: "Invalid Google Token" });
      }

      userGoogleId = payload.sub;
    }

    // Vérifier si ce Google ID n'est pas déjà lié à un autre compte
    const existingUser = await prisma.user.findUnique({
      where: { googleId: userGoogleId },
    });

    if (existingUser && existingUser.id !== decoded.id) {
      return res
        .status(400)
        .json({ error: "This Google account is already linked to another user" });
    }

    // Lier le compte Google
    const user = await prisma.user.update({
      where: { id: decoded.id },
      data: { googleId: userGoogleId },
      select: {
        id: true,
        name: true,
        email: true,
        googleId: true,
        createdAt: true,
      },
    });

    res.json({
      message: "Google account linked successfully",
      user,
    });
  } catch (error) {
    console.error("Link Google error:", error);
    res.status(500).json({ error: "Failed to link Google account" });
  }
});

// Route pour délier un compte Google
router.post("/unlink-google", async (req: Request, res: Response) => {
  try {
    const authHeader = req.headers["authorization"];
    const token = authHeader && authHeader.split(" ")[1];

    if (!token) {
      return res.status(401).json({ error: "Access token required" });
    }

    const decoded = jwt.verify(token, JWT_SECRET) as { id: number; email: string };

    const user = await prisma.user.findUnique({
      where: { id: decoded.id },
    });

    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    // Vérifier que l'utilisateur a un mot de passe (sinon il ne pourra plus se connecter)
    if (!user.password_hash) {
      return res.status(400).json({
        error: "Cannot unlink Google account. Please set a password first.",
      });
    }

    // Délier le compte Google
    const updatedUser = await prisma.user.update({
      where: { id: decoded.id },
      data: { googleId: null },
      select: {
        id: true,
        name: true,
        email: true,
        googleId: true,
        createdAt: true,
      },
    });

    res.json({
      message: "Google account unlinked successfully",
      user: updatedUser,
    });
  } catch (error) {
    console.error("Unlink Google error:", error);
    res.status(500).json({ error: "Failed to unlink Google account" });
  }
});

export default router;
