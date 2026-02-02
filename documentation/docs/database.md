# Database Management

The project uses **PostgreSQL** as the database and **Prisma** as the ORM.

## Schema Definition

The database schema is defined in `backend/prisma/schema.prisma`. 

The core model is `Area`:

```prisma
model Area {
  id     Int  @id @default(autoincrement())
  userId Int
  user   User @relation(fields: [userId], references: [id])

  // Triggers (Action)
  actionService String // e.g., "youtube"
  actionType    String // e.g., "new_video"
  actionParam   String // e.g., Channel ID

  // Results (Reaction)
  reactionService String // e.g., "email"
  reactionType    String // e.g., "send_email"
  reactionParam   String // e.g., User Email

  // State Management
  lastExecutedData String? // Stores last video ID, last timestamp, etc.
}

Making Changes

If you need to store new types of data (e.g., OAuth tokens for a new service), follow these steps:

    Modify backend/prisma/schema.prisma.

    Generate the migration file:

# Inside backend container or locally
npx prisma migrate dev --name name_of_change

Regenerate the client (automatically done by the previous command, but if needed):

npx prisma generate
