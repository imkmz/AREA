import express, { Request, Response } from "express";
import cors from "cors";
import authRoutes from "./routes/auth";
import areaRoutes from "./routes/area";
import calendarRoutes from "./routes/calendar";
import { startScheduler } from "./services/scheduler";
import { PrismaClient } from "@prisma/client";
import nodemailer from "nodemailer";
import axios from "axios";

const prisma = new PrismaClient();

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.GMAIL_USER,
    pass: process.env.GMAIL_PASS,
  },
});

async function sendEmail(to: string, subject: string, text: string) {
  try {
    await transporter.sendMail({
      from: process.env.GMAIL_USER,
      to,
      subject,
      text,
    });
    console.log(`Email sent successfully to ${to}`);
  } catch (error) {
    console.error(`Failed to send email to ${to}:`, error);
  }
}

const app = express();
const port = 8080;

app.use(cors({
  origin: [
    'http://localhost:5173',
    'https://localhost:5173', 
    'http://localhost:5174',
    'https://localhost:5174',
    'http://localhost:3000',
    'https://localhost:3000',
    'http://10.74.254.84:8080',
    'capacitor://localhost',
    'ionic://localhost',
    'https://accounts.google.com',
    'https://oauth2.googleapis.com'
  ],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'Access-Control-Allow-Origin'],
  optionsSuccessStatus: 200
}));

app.use(express.json());

// Health check endpoint
app.get("/health", (req: Request, res: Response) => {
  res.json({ 
    status: "ok", 
    timestamp: new Date().toISOString(),
    port: port 
  });
});

// Auth routes
app.use("/api/auth", authRoutes);

// Area routes
app.use("/api/area", areaRoutes);

// Calendar routes
app.use("/api/calendar", calendarRoutes);

// About.json endpoint - IMPORTANT: Doit être AVANT app.listen()
app.get("/about.json", (req: Request, res: Response) => {
  const aboutData = {
    client: { host: req.ip },
    server: {
      current_time: Math.floor(Date.now() / 1000),
      services: [
        {
          name: "youtube",
          description: "Get notified when a YouTuber posts a video",
          actions: [
            { name: "new_video", description: "A new video is posted on a channel" }
          ],
          reactions: [
            { name: "send_email", description: "Send an email notification" }
          ]
        },
        {
          name: "discord",
          description: "Discord integration for notifications and monitoring",
          actions: [
            { name: "new_message", description: "A new message is posted in a specific channel" },
            { name: "user_joined", description: "A user joins the server" }
          ],
          reactions: [
            { name: "send_webhook", description: "Send a message via Discord webhook" }
          ]
        },
        {
          name: "google-calendar",
          description: "Create events in Google Calendar with Discord notifications",
          actions: [
            { name: "create_event", description: "Create a new event in Google Calendar" }
          ],
          reactions: [
            { name: "send_discord_notification", description: "Send a notification to Discord when event is created" }
          ]
        },
        {
          name: "bitcoin",
          description: "Bitcoin price monitoring and alerts",
          actions: [
            { name: "price_above", description: "Bitcoin price rises above a threshold" },
            { name: "price_below", description: "Bitcoin price drops below a threshold" }
          ],
          reactions: [
            { name: "send_email", description: "Send an email alert" }
          ]
        },
        {
          name: "twitch",
          description: "Get notified when a Twitch streamer goes live",
          actions: [
            { name: "stream_started", description: "A streamer you follow goes live" }
          ],
          reactions: [
            { name: "send_email", description: "Send an email notification" },
            { name: "send_webhook", description: "Send a Discord webhook notification" }
          ]
        },
        {
          name: "tiktok",
          description: "Get notified when a TikTok creator posts a new video",
          actions: [
            { name: "new_video", description: "A new video is posted by a creator" }
          ],
          reactions: [
            { name: "send_email", description: "Send an email notification" },
            { name: "send_webhook", description: "Send a Discord webhook notification" }
          ]
        }
      ]
    }
  };

  res.json(aboutData);
});

async function checkYouTube() {
  console.log("Checking for new videos using YouTube API...");
  const areas = await prisma.area.findMany({
    where: { actionService: "youtube", actionType: "new_video" },
  });

  for (const area of areas) {
    try {
      const channelId = area.actionParam;
      const apiKey = process.env.YOUTUBE_API_KEY;

      if (!apiKey) {
        console.error("YOUTUBE_API_KEY is not set in .env file.");
        continue;
      }

      const response = await axios.get(
        `https://www.googleapis.com/youtube/v3/search?key=${apiKey}&channelId=${channelId}&part=snippet,id&order=date&maxResults=1`
      );

      const latestVideo = response.data.items[0];
      if (!latestVideo) continue;

      const latestVideoId = latestVideo.id.videoId;

      if (area.lastExecutedData !== latestVideoId) {
        console.log(`New video found for channel ${channelId}: ${latestVideo.snippet.title}`);
        
        await triggerReaction(area, latestVideo.snippet.title, `https://www.youtube.com/watch?v=${latestVideoId}`);

        await prisma.area.update({
          where: { id: area.id },
          data: { lastExecutedData: latestVideoId },
        });
      }
    } catch (error) {
      console.error(`Error checking YouTube for area ${area.id}:`, error);
    }
  }
}

async function triggerReaction(area: any, videoTitle: string, videoUrl: string) {
  if (area.reactionService === "email" && area.reactionType === "send_email") {
    const user = await prisma.user.findUnique({ where: { id: area.userId } });
    if (user) {
      await sendEmail(
        area.reactionParam,
        `New YouTube Video: ${videoTitle}`,
        `A new video has been posted on a channel you are tracking.\n\nTitle: ${videoTitle}\nWatch it here: ${videoUrl}`
      );
    }
  }
}

startScheduler();

app.listen(port, '0.0.0.0', () => {
  console.log(`Server is running on http://0.0.0.0:${port}`);
});

app.get("/api/debug/areas", async (req: Request, res: Response) => {
  try {
    const areas = await prisma.area.findMany({
      include: {
        user: {
          select: {
            id: true,
            email: true,
            name: true,
          },
        },
      },
    });
    
    res.json({
      total: areas.length,
      areas: areas.map(area => ({
        id: area.id,
        user: area.user.email,
        trigger: `${area.actionService}:${area.actionType}`,
        triggerParam: area.actionParam,
        reaction: `${area.reactionService}:${area.reactionType}`,
        reactionParam: area.reactionParam,
        lastExecuted: area.lastExecutedData,
      })),
    });
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch areas" });
  }
});