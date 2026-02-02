/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_API_URL: string
  readonly VITE_DISCORD_WEBHOOK_URL: string
  // Ajoutez d'autres variables ici si nécessaire
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}

// Configuration Discord Webhook
export const DISCORD_CONFIG = {
  // ✅ CORRECTION : Utiliser import.meta.env pour Vite
  WEBHOOK_URL: import.meta.env.VITE_DISCORD_WEBHOOK_URL || "",
  
  // Couleurs pour les embeds
  COLORS: {
    SUCCESS: 3066993,  // Vert
    ERROR: 15158332,   // Rouge
    INFO: 3447003,     // Bleu
    WARNING: 16776960  // Jaune
  },
  
  // Avatar du bot (optionnel)
  AVATAR_URL: "https://i.imgur.com/4M34hi2.png"
};

export interface DiscordEmbed {
  title: string;
  description?: string;
  color: number;
  fields?: Array<{
    name: string;
    value: string;
    inline?: boolean;
  }>;
  timestamp?: string;
  footer?: {
    text: string;
    icon_url?: string;
  };
  thumbnail?: {
    url: string;
  };
}

export const sendDiscordWebhook = async (
  webhookUrl: string,
  embeds: DiscordEmbed[],
  username: string = "AREA Bot"
) => {
  try {
    const response = await fetch(webhookUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        username,
        avatar_url: DISCORD_CONFIG.AVATAR_URL,
        embeds
      }),
    });

    if (!response.ok) {
      throw new Error(`Discord webhook failed: ${response.status}`);
    }

    return true;
  } catch (error) {
    console.error("Discord webhook error:", error);
    return false;
  }
};
