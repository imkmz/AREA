import axios from "axios";

interface DiscordMessage {
  id: string;
  content: string;
  author: {
    username: string;
  };
  timestamp: string;
}

/**
 * Récupère les derniers messages d'un channel Discord via l'API REST
 * @param channelId - L'ID du channel Discord
 * @param botToken - Le token du bot Discord
 * @returns Le dernier message ou null
 */
export async function getLatestDiscordMessage(
  channelId: string,
  botToken: string
): Promise<DiscordMessage | null> {
  try {
    const response = await axios.get(
      `https://discord.com/api/v10/channels/${channelId}/messages?limit=1`,
      {
        headers: {
          Authorization: `Bot ${botToken}`,
        },
      }
    );

    if (response.data && response.data.length > 0) {
      return response.data[0];
    }

    return null;
  } catch (error: any) {
    console.error(
      `❌ Error fetching Discord messages from channel ${channelId}:`,
      error.response?.data || error.message
    );
    return null;
  }
}

/**
 * Envoie un message via un webhook Discord
 * @param webhookUrl - L'URL du webhook Discord
 * @param content - Le contenu du message à envoyer
 */
export async function sendDiscordWebhook(
  webhookUrl: string,
  content: string
): Promise<boolean> {
  try {
    await axios.post(webhookUrl, {
      content: content,
      username: "AREA Bot",
    });

    console.log("✅ Discord webhook sent successfully");
    return true;
  } catch (error: any) {
    console.error(
      "❌ Error sending Discord webhook:",
      error.response?.data || error.message
    );
    return false;
  }
}