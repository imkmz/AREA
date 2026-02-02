import axios from 'axios';

/**
 * Récupère le statut de streaming d'un utilisateur Twitch
 * @param userId - Le login du streamer (ex: "pokimane")
 * @returns Les infos du stream ou null si offline
 */
export async function getTwitchStreamStatus(userId: string) {
  try {
    const clientId = process.env.TWITCH_CLIENT_ID;
    const accessToken = process.env.TWITCH_ACCESS_TOKEN;

    if (!clientId || !accessToken) {
      console.error("❌ Twitch credentials not configured");
      return null;
    }

    // 🔗 Appel à l'API Twitch
    const response = await axios.get(
      `https://api.twitch.tv/helix/streams?user_login=${userId}`,
      {
        headers: {
          'Client-ID': clientId,
          'Authorization': `Bearer ${accessToken}`,
        },
      }
    );

    // Si on reçoit des données = streamer est ONLINE
    if (response.data.data && response.data.data.length > 0) {
      return response.data.data[0]; // Retourne les infos du stream
    }

    // Pas de données = streamer est OFFLINE
    return null;
  } catch (error: any) {
    console.error("Twitch API error:", error?.response?.data || error?.message || error);
    return null;
  }
}