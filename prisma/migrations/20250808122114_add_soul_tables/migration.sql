-- CreateTable
CREATE TABLE "SoulProfile" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "userId" INTEGER NOT NULL,
    "age" INTEGER,
    "bio" TEXT,
    "location" TEXT,
    "interests" TEXT NOT NULL DEFAULT '[]',
    "photos" TEXT NOT NULL DEFAULT '[]',
    "isVisible" BOOLEAN NOT NULL DEFAULT true,
    "maxDistance" INTEGER NOT NULL DEFAULT 50,
    "ageRangeMin" INTEGER NOT NULL DEFAULT 18,
    "ageRangeMax" INTEGER NOT NULL DEFAULT 99,
    "showDistance" BOOLEAN NOT NULL DEFAULT true,
    "lastActive" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "SoulProfile_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "SoulLike" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "likerId" INTEGER NOT NULL,
    "likedId" INTEGER NOT NULL,
    "isLike" BOOLEAN NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "SoulLike_likerId_fkey" FOREIGN KEY ("likerId") REFERENCES "SoulProfile" ("userId") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "SoulLike_likedId_fkey" FOREIGN KEY ("likedId") REFERENCES "SoulProfile" ("userId") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "SoulMatch" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "user1Id" INTEGER NOT NULL,
    "user2Id" INTEGER NOT NULL,
    "conversationId" INTEGER,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "matchedAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "lastMessageAt" DATETIME,
    CONSTRAINT "SoulMatch_user1Id_fkey" FOREIGN KEY ("user1Id") REFERENCES "SoulProfile" ("userId") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "SoulMatch_user2Id_fkey" FOREIGN KEY ("user2Id") REFERENCES "SoulProfile" ("userId") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "SoulMatch_conversationId_fkey" FOREIGN KEY ("conversationId") REFERENCES "Conversation" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateIndex
CREATE UNIQUE INDEX "SoulProfile_userId_key" ON "SoulProfile"("userId");

-- CreateIndex
CREATE INDEX "SoulProfile_location_idx" ON "SoulProfile"("location");

-- CreateIndex
CREATE INDEX "SoulProfile_age_idx" ON "SoulProfile"("age");

-- CreateIndex
CREATE INDEX "SoulProfile_lastActive_idx" ON "SoulProfile"("lastActive");

-- CreateIndex
CREATE INDEX "SoulLike_likerId_idx" ON "SoulLike"("likerId");

-- CreateIndex
CREATE INDEX "SoulLike_likedId_idx" ON "SoulLike"("likedId");

-- CreateIndex
CREATE INDEX "SoulLike_createdAt_idx" ON "SoulLike"("createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "SoulLike_likerId_likedId_key" ON "SoulLike"("likerId", "likedId");

-- CreateIndex
CREATE INDEX "SoulMatch_user1Id_idx" ON "SoulMatch"("user1Id");

-- CreateIndex
CREATE INDEX "SoulMatch_user2Id_idx" ON "SoulMatch"("user2Id");

-- CreateIndex
CREATE INDEX "SoulMatch_matchedAt_idx" ON "SoulMatch"("matchedAt");

-- CreateIndex
CREATE UNIQUE INDEX "SoulMatch_user1Id_user2Id_key" ON "SoulMatch"("user1Id", "user2Id");
