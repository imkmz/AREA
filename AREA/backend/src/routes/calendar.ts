import express, { Request, Response } from "express";
import { authenticateToken } from "../middleware/auth";
import { createCalendarEvent } from "../services/googleCalendarService";
import { sendDiscordWebhook } from "../services/discordService";

interface AuthenticatedRequest extends Request {
  user?: { id: number; email: string };
}

const router = express.Router();

/**
 * POST /api/calendar/create-event
 * Crée un événement dans Google Calendar et envoie une notification Discord
 */
router.post(
  "/create-event",
  authenticateToken,
  async (req: AuthenticatedRequest, res: Response) => {
    try {
      const {
        accessToken,
        title,
        description,
        startDateTime,
        endDateTime,
        location,
        discordWebhookUrl,
      } = req.body;

      if (!accessToken || !title || !startDateTime || !endDateTime) {
        return res.status(400).json({ error: "Missing required fields" });
      }

      // Créer l'événement dans Google Calendar
      const event = await createCalendarEvent(accessToken, {
        title,
        description,
        startDateTime,
        endDateTime,
        location,
      });

      // Envoyer une notification Discord
      if (discordWebhookUrl) {
        const discordMessage =
          `📅 **Nouvel événement créé dans Google Calendar**\n\n` +
          `**Titre**: ${title}\n` +
          `**Date de début**: ${new Date(startDateTime).toLocaleString("fr-FR")}\n` +
          `**Date de fin**: ${new Date(endDateTime).toLocaleString("fr-FR")}\n` +
          `${description ? `**Description**: ${description}\n` : ""}` +
          `${location ? `**Lieu**: ${location}\n` : ""}` +
          `\n🔗 [Voir dans Google Calendar](${event.htmlLink})`;

        await sendDiscordWebhook(discordWebhookUrl, discordMessage);
      }

      res.json({
        message: "Event created successfully",
        event: {
          id: event.id,
          title: event.summary,
          link: event.htmlLink,
          startDateTime: event.start?.dateTime,
          endDateTime: event.end?.dateTime,
        },
      });
    } catch (error: any) {
      console.error("Error creating calendar event:", error);
      res.status(500).json({ error: error.message });
    }
  }
);

export default router;