import cron from "node-cron";
import prisma from "../database/db";
import Parser from "rss-parser";
import nodemailer from "nodemailer";
import {
  getLatestDiscordMessage,
  sendDiscordWebhook,
} from "./discordService";
import { getTwitchStreamStatus } from "./twitchService";
import { sendTelegramMessage } from "../services/telegram";
import { sendMailAndNotifyTelegram } from "./mailService";
import { getBitcoinPrice, checkBitcoinThreshold } from "./bitcoinService";

const parser = new Parser();

// Configuration de Nodemailer (Gmail)
const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.GMAIL_USER,
    pass: process.env.GMAIL_PASS,
  },
});

function isValidYouTubeChannelId(channelId: string): boolean {
  return /^UC[a-zA-Z0-9_-]{22}$/.test(channelId);
}

export const startScheduler = () => {
  cron.schedule("* * * * *", async () => {
    console.log("🔄 Checking active AREAs...");

    const areas = await prisma.area.findMany();

    for (const area of areas) {
      if (
        area.actionService === "youtube" &&
        area.actionType === "new_video"
      ) {
        try {
          const channelId = area.actionParam;

          if (!isValidYouTubeChannelId(channelId)) {
            console.error(
              `❌ AREA ${area.id}: Invalid YouTube Channel ID format: "${channelId}"`
            );
            console.log(
              `💡 Tip: YouTube Channel IDs must start with "UC" and be 24 characters long.`
            );
            console.log(`🗑️  Please delete this AREA via: DELETE FROM "Area" WHERE id = ${area.id};`);
            continue; // Skip cette AREA
          }

          const apiKey = process.env.YOUTUBE_API_KEY;
          if (!apiKey) {
            console.error(`❌ YOUTUBE_API_KEY is not set in .env`);
            continue;
          }
          const url = new URL("https://www.googleapis.com/youtube/v3/search");
          url.searchParams.set("part", "snippet");
          url.searchParams.set("channelId", channelId);
          url.searchParams.set("order", "date");
          url.searchParams.set("type", "video");
          url.searchParams.set("maxResults", "1");
          url.searchParams.set("key", apiKey);

          console.log(`📺 Checking YouTube API for AREA ${area.id}: ${channelId}`);

          const resp = await fetch(url);
          if (!resp.ok) {
            const body = await resp.text();
            console.error(`❌ AREA ${area.id}: YouTube API error ${resp.status} - ${body}`);
            continue;
          }
          const data = await resp.json();

          const item = data.items?.[0];
          if (!item) {
            console.log(`ℹ️  AREA ${area.id}: No videos found for channel ${channelId}`);
            continue;
          }

          const latestVideoId = item.id.videoId;
          const latestVideoTitle = item.snippet.title;
          const latestVideoLink = `https://www.youtube.com/watch?v=${latestVideoId}`;

          if (latestVideoId !== area.lastExecutedData) {
            console.log(`🆕 AREA ${area.id}: New video found: "${latestVideoTitle}"`);

            if (
              area.reactionService === "email" &&
              area.reactionType === "send_email"
            ) {
              await sendMailAndNotifyTelegram({
                to: area.reactionParam,
                subject: `New YouTube Video: ${latestVideoTitle}`,
                text: `A new video has been posted!\n\nTitle: ${latestVideoTitle}\nLink: ${latestVideoLink}`,
              });
              console.log(`📧 AREA ${area.id}: Email sent to ${area.reactionParam} (Telegram notified)`);
            }

            // REACTION: TELEGRAM MESSAGE
            if (
              area.reactionService === "telegram" &&
              area.reactionType === "send_message"
            ) {
              await sendTelegramMessage(
                `🎥 <b>New YouTube Video</b>\n<b>${latestVideoTitle}</b>\n${latestVideoLink}`,
                area.reactionParam
              );
              console.log(`📨 AREA ${area.id}: Telegram message sent to ${area.reactionParam}`);
            }

            // REACTION: DISCORD WEBHOOK
            if (
              area.reactionService === "discord" &&
              area.reactionType === "send_webhook"
            ) {
              await sendDiscordWebhook(
                area.reactionParam,
                `🎥 **New YouTube Video!**\n\n**${latestVideoTitle}**\n${latestVideoLink}`
              );
              console.log(`📢 AREA ${area.id}: Discord webhook sent`);
            }

            // Mettre à jour la base de données
            await prisma.area.update({
              where: { id: area.id },
              data: { lastExecutedData: latestVideoId },
            });
          } else {
            console.log(`✓ AREA ${area.id}: No new videos (latest: "${latestVideoTitle}")`);
          }
        } catch (err: any) {
          console.error(
            `❌ AREA ${area.id}: Error processing YouTube API trigger:`,
            err.message || err
          );
        }
      }

      // -----------------------------------------------------------
      // TRIGGER: DISCORD - NEW MESSAGE
      // -----------------------------------------------------------
      if (
        area.actionService === "discord" &&
        area.actionType === "new_message"
      ) {
        try {
          const botToken = process.env.DISCORD_BOT_TOKEN;
          if (!botToken) {
            console.error("❌ DISCORD_BOT_TOKEN is not set in .env file");
            continue;
          }

          const latestMessage = await getLatestDiscordMessage(
            area.actionParam,
            botToken
          );

          if (!latestMessage) continue;

          // Si c'est un nouveau message
          if (latestMessage.id !== area.lastExecutedData) {
            console.log(
              `🆕 New Discord message from ${latestMessage.author.username}: ${latestMessage.content}`
            );

            // REACTION: EMAIL
            if (
              area.reactionService === "email" &&
              area.reactionType === "send_email"
            ) {
              await transporter.sendMail({
                from: process.env.GMAIL_USER,
                to: area.reactionParam,
                subject: `New Discord Message from ${latestMessage.author.username}`,
                text: `A new message was posted in your Discord channel!\n\nAuthor: ${latestMessage.author.username}\nMessage: ${latestMessage.content}`,
              });
              console.log("📧 Email sent for Discord message!");
            }

            // REACTION: DISCORD WEBHOOK
            if (
              area.reactionService === "discord" &&
              area.reactionType === "send_webhook"
            ) {
              await sendDiscordWebhook(
                area.reactionParam,
                `💬 **New message from ${latestMessage.author.username}**\n\n${latestMessage.content}`
              );
            }

            await prisma.area.update({
              where: { id: area.id },
              data: { lastExecutedData: latestMessage.id },
            });
          }
        } catch (err) {
          console.error(
            `❌ Error processing AREA ${area.id} (Discord):`,
            err
          );
        }
      }

      // -----------------------------------------------------------
      // TRIGGER: TWITCH - STREAM STARTED
      // -----------------------------------------------------------
      if (
        area.actionService === "twitch" &&
        area.actionType === "stream_started"
      ) {
        const twitchLogin = area.actionParam; // Déclaré ici, AVANT le try
        try {
          console.log(`📺 Checking Twitch stream for AREA ${area.id}: ${twitchLogin}`);

          // 🔎 ÉTAPE 1: Vérifier si le streamer est live
          const streamInfo = await getTwitchStreamStatus(twitchLogin);

          if (!streamInfo) {
            // Le streamer est OFFLINE
            if (area.lastExecutedData === "live") {
              // Il était live avant, maintenant il ne l'est plus
              console.log(`🔴 Stream ended for ${twitchLogin}`);
              await prisma.area.update({
                where: { id: area.id },
                data: { lastExecutedData: "offline" },
              });
            }
            continue; // ⏭️ Passer à l'AREA suivante
          }

          // Le streamer est ONLINE ✅
          if (area.lastExecutedData !== "live") {
            // 🆕 C'est la première fois qu'on le détecte comme live
            console.log(`🟢 Stream started for ${twitchLogin}: "${streamInfo.title}"`);

            // 💌 ÉTAPE 2: RÉACTION - EMAIL
            if (
              area.reactionService === "email" &&
              area.reactionType === "send_email"
            ) {
              await transporter.sendMail({
                from: process.env.GMAIL_USER,
                to: area.reactionParam, // L'email de l'utilisateur
                subject: `🔴 ${streamInfo.user_name} is now LIVE on Twitch!`,
                text: `${streamInfo.user_name} just started streaming!\n\nTitle: ${streamInfo.title}\nGame: ${streamInfo.game_name}\nViewers: ${streamInfo.viewer_count}\n\nWatch here: https://twitch.tv/${twitchLogin}`,
                html: `
                  <h2>🔴 ${streamInfo.user_name} is LIVE!</h2>
                  <p><strong>${streamInfo.title}</strong></p>
                  <p>Game: ${streamInfo.game_name}</p>
                  <p>Viewers: ${streamInfo.viewer_count}</p>
                  <a href="https://twitch.tv/${twitchLogin}">Watch on Twitch →</a>
                `,
              });
              console.log(`📧 Email sent to ${area.reactionParam}`);
            }

            // 🎮 ÉTAPE 2bis: RÉACTION - DISCORD WEBHOOK
            if (
              area.reactionService === "discord" &&
              area.reactionType === "send_webhook"
            ) {
              await sendDiscordWebhook(
                area.reactionParam, // L'URL du webhook Discord
                `🔴 **${streamInfo.user_name} is LIVE on Twitch!**\n\n**${streamInfo.title}**\nGame: ${streamInfo.game_name}\nViewers: ${streamInfo.viewer_count}\n\nhttps://twitch.tv/${twitchLogin}`
              );
              console.log(`📢 Discord webhook sent for ${twitchLogin}`);
            }

            // 💾 ÉTAPE 3: Mettre à jour la DB pour ne pas renvoyer 2x l'email
            await prisma.area.update({
              where: { id: area.id },
              data: { lastExecutedData: "live" },
            });
          }
        } catch (err: any) {
          console.error(
            `❌ Error checking Twitch stream for ${twitchLogin}:`,
            err?.response?.data || err?.message || err
          );
        }
      }

      // -----------------------------------------------------------
      // TRIGGER: TIKTOK - NEW VIDEO
      // -----------------------------------------------------------
      if (
        area.actionService === "tiktok" &&
        area.actionType === "new_video"
      ) {
        try {
          const { getLatestTikTokVideo, isValidTikTokUsername } = await import('./tiktokService');
          
          const username = area.actionParam;

          // ✅ VALIDATION : Vérifier le format du username TikTok
          if (!isValidTikTokUsername(username)) {
            console.error(
              `❌ AREA ${area.id}: Invalid TikTok username format: "${username}"`
            );
            continue;
          }

          console.log(`🎵 Checking TikTok for AREA ${area.id}: @${username}`);

          const latestVideo = await getLatestTikTokVideo(username);

          if (!latestVideo) {
            console.log(`ℹ️  AREA ${area.id}: No videos found for TikTok user @${username}`);
            continue;
          }

          console.log(`📹 Latest TikTok video ID: ${latestVideo.id}, Title: "${latestVideo.title}"`);
          console.log(`💾 Last executed video ID: ${area.lastExecutedData || 'null (first check)'}`);

          // Si c'est une nouvelle vidéo
          if (latestVideo.id !== area.lastExecutedData) {
            console.log(`🆕 AREA ${area.id}: New TikTok video detected!`);
            console.log(`   Title: "${latestVideo.title}"`);
            console.log(`   Link: ${latestVideo.link}`);
            console.log(`   Posted: ${latestVideo.createdAt}`);

            // REACTION: EMAIL
            if (
              area.reactionService === "email" &&
              area.reactionType === "send_email"
            ) {
              await transporter.sendMail({
                from: process.env.GMAIL_USER,
                to: area.reactionParam,
                subject: `New TikTok Video from @${username}`,
                text: `A new TikTok video has been posted by @${username}!\n\nTitle: ${latestVideo.title}\nLink: ${latestVideo.link}\nPosted at: ${latestVideo.createdAt}`,
                html: `
                  <h2>🎵 New TikTok Video!</h2>
                  <p><strong>Creator:</strong> @${username}</p>
                  <p><strong>Title:</strong> ${latestVideo.title}</p>
                  <p><strong>Link:</strong> <a href="${latestVideo.link}">Watch on TikTok</a></p>
                  <p><strong>Posted:</strong> ${latestVideo.createdAt}</p>
                `,
              });
              console.log(`📧 AREA ${area.id}: Email sent to ${area.reactionParam}`);
            }

            // REACTION: DISCORD WEBHOOK
            if (
              area.reactionService === "discord" &&
              area.reactionType === "send_webhook"
            ) {
              await sendDiscordWebhook(
                area.reactionParam,
                `🎵 **New TikTok Video from @${username}!**\n\n**${latestVideo.title}**\n\n${latestVideo.link}`
              );
              console.log(`📢 AREA ${area.id}: Discord webhook sent`);
            }

            // Mettre à jour la base de données
            await prisma.area.update({
              where: { id: area.id },
              data: { lastExecutedData: latestVideo.id },
            });
          } else {
            console.log(`✓ AREA ${area.id}: No new TikTok videos (latest: "${latestVideo.title}")`);
          }
        } catch (err: any) {
          console.error(
            `❌ Error processing TikTok AREA ${area.id}:`,
            err.message || err
          );
        }
      }

      // -----------------------------------------------------------
      // TRIGGER: BITCOIN - PRICE ABOVE/BELOW
      // -----------------------------------------------------------
      if (
        area.actionService === "bitcoin" &&
        (area.actionType === "price_above" || area.actionType === "price_below")
      ) {
        try {
          console.log(`₿ Checking Bitcoin price for AREA ${area.id}`);
          
          // Récupérer le prix actuel du Bitcoin
          const currentPrice = await getBitcoinPrice();
          
          // Parser le paramètre: "92111.21|price_above"
          const [thresholdStr, triggerType] = area.actionParam.split('|');
          const threshold = parseFloat(thresholdStr);
          
          if (isNaN(threshold)) {
            console.error(`❌ AREA ${area.id}: Invalid threshold format: "${area.actionParam}"`);
            continue;
          }
          
          // Récupérer le dernier prix enregistré (ou null si première fois)
          const lastPrice = area.lastExecutedData ? parseFloat(area.lastExecutedData) : null;
          
          // Vérifier si le seuil est franchi
          const thresholdCrossed = checkBitcoinThreshold(
            currentPrice,
            lastPrice,
            threshold,
            area.actionType === "price_above" ? "above" : "below"
          );
          
          if (thresholdCrossed) {
            const direction = area.actionType === "price_above" ? "au-dessus" : "en-dessous";
            console.log(`🚨 AREA ${area.id}: Bitcoin price ${direction} threshold! Current: $${currentPrice}, Threshold: $${threshold}`);
            
            // REACTION: EMAIL
            if (
              area.reactionService === "email" &&
              area.reactionType === "send_email"
            ) {
              await transporter.sendMail({
                from: process.env.GMAIL_USER,
                to: area.reactionParam,
                subject: `🚨 Bitcoin Alert: Prix ${direction} de $${threshold.toLocaleString()}`,
                text: `Le prix du Bitcoin est maintenant ${direction} de votre seuil!\n\nPrix actuel: $${currentPrice.toLocaleString()}\nSeuil défini: $${threshold.toLocaleString()}\nType d'alerte: ${area.actionType}`,
                html: `
                  <h2>🚨 Bitcoin Price Alert</h2>
                  <p>Le prix du Bitcoin est maintenant <strong>${direction}</strong> de votre seuil!</p>
                  <p><strong>Prix actuel:</strong> $${currentPrice.toLocaleString()}</p>
                  <p><strong>Seuil défini:</strong> $${threshold.toLocaleString()}</p>
                  <p><strong>Type d'alerte:</strong> ${area.actionType}</p>
                `,
              });
              console.log(`📧 AREA ${area.id}: Bitcoin alert email sent to ${area.reactionParam}`);
            }
            
            // REACTION: DISCORD WEBHOOK
            if (
              area.reactionService === "discord" &&
              area.reactionType === "send_webhook"
            ) {
              await sendDiscordWebhook(
                area.reactionParam,
                `🚨 **Bitcoin Price Alert!**\n\nLe prix du Bitcoin est maintenant **${direction}** de votre seuil!\n\n**Prix actuel:** $${currentPrice.toLocaleString()}\n**Seuil défini:** $${threshold.toLocaleString()}`
              );
              console.log(`📢 AREA ${area.id}: Bitcoin alert Discord webhook sent`);
            }
            
            // Mettre à jour le dernier prix
            await prisma.area.update({
              where: { id: area.id },
              data: { lastExecutedData: currentPrice.toString() },
            });
          } else {
            console.log(`✓ AREA ${area.id}: Bitcoin price $${currentPrice.toLocaleString()} - No threshold crossed (threshold: $${threshold.toLocaleString()})`);
            
            // Mettre à jour le prix actuel même si le seuil n'est pas franchi
            await prisma.area.update({
              where: { id: area.id },
              data: { lastExecutedData: currentPrice.toString() },
            });
          }
        } catch (err: any) {
          console.error(
            `❌ Error processing Bitcoin AREA ${area.id}:`,
            err.message || err
          );
        }
      }
    }
  });

  console.log("✅ Scheduler started - checking every minute");
};