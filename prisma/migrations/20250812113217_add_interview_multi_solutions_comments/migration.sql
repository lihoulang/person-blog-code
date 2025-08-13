-- CreateTable
CREATE TABLE "InterviewSolution" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "questionId" INTEGER NOT NULL,
    "title" TEXT NOT NULL,
    "content" TEXT NOT NULL,
    "approach" TEXT,
    "timeComplexity" TEXT,
    "spaceComplexity" TEXT,
    "codeExample" TEXT,
    "language" TEXT,
    "pros" TEXT,
    "cons" TEXT,
    "difficulty" INTEGER NOT NULL DEFAULT 1,
    "popularity" INTEGER NOT NULL DEFAULT 0,
    "authorId" INTEGER,
    "isVerified" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "InterviewSolution_questionId_fkey" FOREIGN KEY ("questionId") REFERENCES "InterviewQuestion" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "InterviewSolution_authorId_fkey" FOREIGN KEY ("authorId") REFERENCES "User" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "InterviewComment" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "questionId" INTEGER NOT NULL,
    "content" TEXT NOT NULL,
    "authorId" INTEGER,
    "authorName" TEXT,
    "authorEmail" TEXT,
    "isPublic" BOOLEAN NOT NULL DEFAULT true,
    "parentId" INTEGER,
    "likes" INTEGER NOT NULL DEFAULT 0,
    "dislikes" INTEGER NOT NULL DEFAULT 0,
    "isApproved" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "InterviewComment_questionId_fkey" FOREIGN KEY ("questionId") REFERENCES "InterviewQuestion" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "InterviewComment_authorId_fkey" FOREIGN KEY ("authorId") REFERENCES "User" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "InterviewComment_parentId_fkey" FOREIGN KEY ("parentId") REFERENCES "InterviewComment" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "SolutionComment" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "solutionId" INTEGER NOT NULL,
    "content" TEXT NOT NULL,
    "authorId" INTEGER,
    "authorName" TEXT,
    "authorEmail" TEXT,
    "likes" INTEGER NOT NULL DEFAULT 0,
    "dislikes" INTEGER NOT NULL DEFAULT 0,
    "isApproved" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "SolutionComment_solutionId_fkey" FOREIGN KEY ("solutionId") REFERENCES "InterviewSolution" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "SolutionComment_authorId_fkey" FOREIGN KEY ("authorId") REFERENCES "User" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "InterviewNote" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "questionId" INTEGER NOT NULL,
    "userId" INTEGER NOT NULL,
    "content" TEXT NOT NULL,
    "tags" TEXT NOT NULL DEFAULT '[]',
    "importance" INTEGER NOT NULL DEFAULT 1,
    "reviewCount" INTEGER NOT NULL DEFAULT 0,
    "lastReviewed" DATETIME,
    "nextReview" DATETIME,
    "mastery" INTEGER NOT NULL DEFAULT 0,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "InterviewNote_questionId_fkey" FOREIGN KEY ("questionId") REFERENCES "InterviewQuestion" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "InterviewNote_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateIndex
CREATE INDEX "InterviewSolution_questionId_idx" ON "InterviewSolution"("questionId");

-- CreateIndex
CREATE INDEX "InterviewSolution_authorId_idx" ON "InterviewSolution"("authorId");

-- CreateIndex
CREATE INDEX "InterviewSolution_popularity_idx" ON "InterviewSolution"("popularity");

-- CreateIndex
CREATE INDEX "InterviewComment_questionId_idx" ON "InterviewComment"("questionId");

-- CreateIndex
CREATE INDEX "InterviewComment_authorId_idx" ON "InterviewComment"("authorId");

-- CreateIndex
CREATE INDEX "InterviewComment_createdAt_idx" ON "InterviewComment"("createdAt");

-- CreateIndex
CREATE INDEX "SolutionComment_solutionId_idx" ON "SolutionComment"("solutionId");

-- CreateIndex
CREATE INDEX "SolutionComment_authorId_idx" ON "SolutionComment"("authorId");

-- CreateIndex
CREATE INDEX "InterviewNote_userId_idx" ON "InterviewNote"("userId");

-- CreateIndex
CREATE INDEX "InterviewNote_importance_idx" ON "InterviewNote"("importance");

-- CreateIndex
CREATE INDEX "InterviewNote_nextReview_idx" ON "InterviewNote"("nextReview");

-- CreateIndex
CREATE UNIQUE INDEX "InterviewNote_questionId_userId_key" ON "InterviewNote"("questionId", "userId");
