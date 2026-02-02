import axios from 'axios';
import crypto from 'crypto';

interface TikTokVideo {
  id: string;
  title: string;
  link: string;
  createdAt: string;
  author: {
    username: string;
    nickname: string;
  };
}

/**
 * Récupère les vidéos récentes d'un utilisateur TikTok via RapidAPI
 * @param username - Le nom d'utilisateur TikTok (sans @)
 * @returns La vidéo la plus récente ou null
 */
export async function getLatestTikTokVideo(username: string) {
  try {
    const apiKey = process.env.TIKTOK_API_KEY;
    const apiHost = process.env.TIKTOK_API_HOST || 'tiktok-scraper7.p.rapidapi.com';

    if (!apiKey) {
      console.error('❌ TIKTOK_API_KEY is not set in environment variables');
      return null;
    }

    console.log(`🎵 Fetching TikTok videos for @${username}`);

    // Utilisation de l'API RapidAPI TikTok Scraper
    const response = await axios.get(
      `https://${apiHost}/user/posts`,
      {
        params: {
          user_id: username,
          count: 1
        },
        headers: {
          'X-RapidAPI-Key': apiKey,
          'X-RapidAPI-Host': apiHost
        }
      }
    );

    if (!response.data || !response.data.data || response.data.data.videos.length === 0) {
      console.log(`ℹ️  No videos found for @${username}`);
      return null;
    }

    const video = response.data.data.videos[0];

    return {
      id: video.video_id || video.aweme_id,
      title: video.title || video.desc || 'No title',
      link: video.video_url || `https://www.tiktok.com/@${username}/video/${video.video_id}`,
      createdAt: new Date(video.create_time * 1000).toISOString(),
    };
  } catch (error: any) {
    if (error.response) {
      console.error('❌ TikTok API Error:', error.response.status, error.response.data);
    } else {
      console.error('❌ Error fetching TikTok video:', error.message);
    }
    return null;
  }
}

/**
 * Valide qu'un username TikTok est au bon format
 */
export function isValidTikTokUsername(username: string): boolean {
  // Les usernames TikTok font entre 2 et 24 caractères
  // Peuvent contenir lettres, chiffres, tirets et underscores
  return /^[a-zA-Z0-9_.-]{2,24}$/.test(username);
}