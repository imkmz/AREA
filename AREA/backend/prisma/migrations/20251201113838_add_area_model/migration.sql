-- CreateTable
CREATE TABLE "Area" (
    "id" SERIAL NOT NULL,
    "userId" INTEGER NOT NULL,
    "actionService" TEXT NOT NULL DEFAULT 'youtube',
    "actionType" TEXT NOT NULL DEFAULT 'new_video',
    "actionParam" TEXT NOT NULL,
    "reactionService" TEXT NOT NULL DEFAULT 'email',
    "reactionType" TEXT NOT NULL DEFAULT 'send_email',
    "reactionParam" TEXT NOT NULL,
    "lastExecutedData" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Area_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "Area" ADD CONSTRAINT "Area_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
