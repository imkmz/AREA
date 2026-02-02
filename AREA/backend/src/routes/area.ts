import { Router, Request, Response } from "express";
import { PrismaClient } from "@prisma/client";
import { authenticateToken } from "../middleware/auth";

interface AuthenticatedRequest extends Request {
  user?: {
    id: number;
    email: string;
  };
}

const router = Router();
const prisma = new PrismaClient();

router.post("/create", authenticateToken, async (req: AuthenticatedRequest, res: Response) => {
  console.log("\n🔵 ========== CRÉATION D'AREA ==========");
  console.log("📥 Request Body:", JSON.stringify(req.body, null, 2));
  console.log("👤 User ID:", req.user?.id);
  console.log("📧 User Email:", req.user?.email);
  
  const {
    actionService,
    actionType,
    actionParam,
    reactionService,
    reactionType,
    reactionParam,
  } = req.body;
  
  const userId = req.user?.id;

  console.log("🔍 Validation des champs:");
  console.log("  - actionService:", actionService || "❌ MANQUANT");
  console.log("  - actionType:", actionType || "❌ MANQUANT");
  console.log("  - actionParam:", actionParam || "❌ MANQUANT");
  console.log("  - reactionService:", reactionService || "❌ MANQUANT");
  console.log("  - reactionType:", reactionType || "❌ MANQUANT");
  console.log("  - reactionParam:", reactionParam || "❌ MANQUANT");

  if (
    !actionService ||
    !actionType ||
    !actionParam ||
    !reactionService ||
    !reactionType ||
    !reactionParam
  ) {
    console.log("❌ ERREUR: Champs manquants");
    return res.status(400).json({ message: "Tous les champs sont requis." });
  }

  if (!userId) {
    console.log("❌ ERREUR: User non authentifié");
    return res.status(401).json({ message: "User not authenticated." });
  }

  try {
    console.log("💾 Tentative de sauvegarde dans la base de données...");
    const area = await prisma.area.create({
      data: {
        userId,
        actionService,
        actionType,
        actionParam,
        reactionService,
        reactionType,
        reactionParam,
        lastExecutedData: "",
      },
    });
    console.log("✅ AREA créée avec succès!");
    console.log("🆔 AREA ID:", area.id);
    console.log("📊 AREA complète:", JSON.stringify(area, null, 2));
    console.log("🔵 ========================================\n");
    
    res.status(201).json({ message: "AREA créée avec succès", area });
  } catch (error) {
    console.error("❌ ERREUR lors de la création de l'AREA:", error);
    console.error("📋 Stack trace:", error instanceof Error ? error.stack : "N/A");
    console.log("🔵 ========================================\n");
    res.status(500).json({ message: "Erreur interne du serveur.", error: error instanceof Error ? error.message : "Unknown error" });
  }
});

// Route pour lister les AREAs de l'utilisateur
router.get("/list", authenticateToken, async (req: AuthenticatedRequest, res: Response) => {
  console.log("\n🟢 ========== LISTING DES AREAS ==========");
  console.log("👤 User ID:", req.user?.id);
  console.log("📧 User Email:", req.user?.email);
  
  const userId = req.user?.id;

  if (!userId) {
    console.log("❌ ERREUR: User non authentifié");
    return res.status(401).json({ message: "User not authenticated." });
  }

  try {
    console.log("🔍 Recherche des AREAs pour l'utilisateur", userId);
    const areas = await prisma.area.findMany({
      where: { userId },
      orderBy: { id: "desc" },
    });

    console.log(`✅ ${areas.length} AREA(s) trouvée(s)`);
    areas.forEach((area, index) => {
      console.log(`\n  📌 AREA #${index + 1}:`);
      console.log(`     ID: ${area.id}`);
      console.log(`     Service: ${area.actionService} → ${area.reactionService}`);
      console.log(`     Action: ${area.actionType} (${area.actionParam})`);
      console.log(`     Réaction: ${area.reactionType} (${area.reactionParam})`);
    });
    console.log("🟢 ========================================\n");

    res.json({ areas });
  } catch (error) {
    console.error("❌ ERREUR lors du listing:", error);
    console.error("📋 Stack trace:", error instanceof Error ? error.stack : "N/A");
    console.log("🟢 ========================================\n");
    res.status(500).json({ message: "Internal server error." });
  }
});

// Route pour supprimer une AREA
router.delete("/delete/:id", authenticateToken, async (req: AuthenticatedRequest, res: Response) => {
  const userId = req.user?.id;
  const areaId = parseInt(req.params.id);

  if (!userId) {
    return res.status(401).json({ message: "User not authenticated." });
  }

  try {
    // Vérifier que l'AREA appartient bien à l'utilisateur
    const area = await prisma.area.findUnique({
      where: { id: areaId },
    });

    if (!area) {
      return res.status(404).json({ message: "AREA not found." });
    }

    if (area.userId !== userId) {
      return res.status(403).json({ message: "Unauthorized." });
    }

    // Supprimer l'AREA
    await prisma.area.delete({
      where: { id: areaId },
    });

    res.json({ message: "AREA deleted successfully." });
  } catch (error) {
    console.error("Error deleting area:", error);
    res.status(500).json({ message: "Internal server error." });
  }
});

export default router;