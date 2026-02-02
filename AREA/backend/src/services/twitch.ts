import axios from 'axios';

function getTwitchAuthToken(): string {

    const clientId = process.env.TWITCH_CLIENT_ID;
    const clientSecret = process.env.TWITCH_CLIENT_SECRET;

    if (!clientId || !clientSecret) {
        throw new Error("Twitch client ID or secret is not set in environment variables.");
    }

    // Logic to get and return the Twitch auth token using clientId and clientSecret
    // This is a placeholder implementation
    return `token_for_${clientId}`;
}

async function checkIfStreaming(channelId: string): Promise<boolean> {
    const token = getTwitchAuthToken();
    const url = `https://api.twitch.tv/helix/streams?user_id=${channelId}`;
    let isLive = false;

    try {
        const response = await axios.get(url, {
            headers: {
                'Client-ID': process.env.TWITCH_CLIENT_ID || '',
                'Authorization': `Bearer ${token}`
            }
        });
        isLive = response.data.data.length > 0;
    } catch (error) {
        console.error("Error checking Twitch stream status:", error);
    }
    return isLive;
}

export { getTwitchAuthToken, checkIfStreaming };

