# Adding a New Service (Backend)

The backend is the "brain" of the automation. It handles the service declaration (`about.json`), the polling logic (`scheduler.ts`), and the creation routes (`area.ts`).

## Step 1: Declare the Service

Open `src/index.ts`. Add your service definition to the `aboutData` object so it appears in `/about.json`. This is mandatory for the AREA protocol.

```typescript
{
  name: "twitch",
  description: "Streaming platform",
  actions: [{ name: "stream_started", description: "Streamer goes live" }],
  reactions: []
}

Step 2: Implement Logic in Scheduler

Open src/services/scheduler.ts. This is where the polling happens (checking triggers periodically).

    Fetch Areas: Retrieve all areas connected to your service.

    Check Trigger: Call the external API.

    Execute Reaction: If the condition is met and it's new data.

// Example inside cron.schedule loop in scheduler.ts

const twitchAreas = await prisma.area.findMany({
  where: { actionService: "twitch", actionType: "stream_started" },
});

for (const area of twitchAreas) {
  try {
    // 1. Call Twitch API with area.actionParam (e.g., channel name)
    const isLive = await checkTwitchApi(area.actionParam);

    // 2. Compare with last known state
    if (isLive && area.lastExecutedData !== "live") {
      console.log(`Stream started for ${area.actionParam}`);

      // 3. Trigger Reaction (e.g., Send Email)
      await transporter.sendMail({
        to: area.reactionParam,
        subject: "Stream Started!",
        text: `Go watch ${area.actionParam} on Twitch!`,
      });

      // 4. Update state to avoid spam
      await prisma.area.update({
        where: { id: area.id },
        data: { lastExecutedData: "live" },
      });
    }
  } catch (err) {
    console.error("Error processing Twitch area", err);
  }
}

Step 3: Create the API Route

You need an endpoint to save the user's configuration in the database.
Open src/routes/area.ts or create a new route file if necessary.

Ideally, update the generic /api/area/create route to handle your service, or create a specific validator if your service needs specific tokens.
