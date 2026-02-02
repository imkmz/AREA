import { google } from 'googleapis';

const oauth2Client = new google.auth.OAuth2(
  process.env.GOOGLE_CLIENT_ID,
  process.env.GOOGLE_CLIENT_SECRET
);

/**
 * Créer un événement dans Google Calendar
 */
export async function createCalendarEvent(
  accessToken: string,
  eventDetails: {
    title: string;
    description?: string;
    startDateTime: string;
    endDateTime: string;
    location?: string;
  }
) {
  try {
    oauth2Client.setCredentials({ access_token: accessToken });

    const calendar = google.calendar({ version: 'v3', auth: oauth2Client });

    const event = {
      summary: eventDetails.title,
      description: eventDetails.description,
      location: eventDetails.location,
      start: {
        dateTime: eventDetails.startDateTime,
        timeZone: 'Europe/Paris',
      },
      end: {
        dateTime: eventDetails.endDateTime,
        timeZone: 'Europe/Paris',
      },
    };

    const response = await calendar.events.insert({
      calendarId: 'primary',
      requestBody: event,
    });

    console.log('✅ Event created:', response.data.htmlLink);
    return response.data;
  } catch (error: any) {
    console.error('❌ Error creating calendar event:', error.message);
    throw error;
  }
}

/**
 * Obtenir l'URL d'autorisation Google Calendar
 */
export function getGoogleCalendarAuthUrl(): string {
  const scopes = [
    'https://www.googleapis.com/auth/calendar.events',
  ];

  return oauth2Client.generateAuthUrl({
    access_type: 'offline',
    scope: scopes,
    prompt: 'consent',
  });
}

/**
 * Échanger le code d'autorisation contre un access token
 */
export async function getCalendarAccessToken(code: string) {
  try {
    const { tokens } = await oauth2Client.getToken(code);
    return tokens;
  } catch (error: any) {
    console.error('❌ Error getting access token:', error.message);
    throw error;
  }
}