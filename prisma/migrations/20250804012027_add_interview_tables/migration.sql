-- CreateTable
CREATE TABLE "InterviewQuestion" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "title" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "level" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "company" TEXT NOT NULL,
    "question" TEXT NOT NULL,
    "answer" TEXT NOT NULL,
    "tips" TEXT NOT NULL,
    "relatedQuestions" TEXT NOT NULL,
    "tags" TEXT NOT NULL,
    "frequency" INTEGER NOT NULL DEFAULT 0,
    "likes" INTEGER NOT NULL DEFAULT 0,
    "difficulty" INTEGER NOT NULL DEFAULT 1,
    "sourceUrl" TEXT,
    "crawledAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "InterviewQuestionTag" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "name" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- CreateTable
CREATE TABLE "CrawlerTask" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "type" TEXT NOT NULL,
    "status" TEXT NOT NULL,
    "totalCount" INTEGER NOT NULL DEFAULT 0,
    "successCount" INTEGER NOT NULL DEFAULT 0,
    "failedCount" INTEGER NOT NULL DEFAULT 0,
    "keywords" TEXT,
    "sourceUrl" TEXT,
    "startedAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "completedAt" DATETIME,
    "errorMessage" TEXT
);

-- CreateIndex
CREATE INDEX "InterviewQuestion_category_idx" ON "InterviewQuestion"("category");

-- CreateIndex
CREATE INDEX "InterviewQuestion_level_idx" ON "InterviewQuestion"("level");

-- CreateIndex
CREATE INDEX "InterviewQuestion_type_idx" ON "InterviewQuestion"("type");

-- CreateIndex
CREATE INDEX "InterviewQuestion_company_idx" ON "InterviewQuestion"("company");

-- CreateIndex
CREATE INDEX "InterviewQuestion_frequency_idx" ON "InterviewQuestion"("frequency");

-- CreateIndex
CREATE UNIQUE INDEX "InterviewQuestionTag_name_key" ON "InterviewQuestionTag"("name");

-- CreateIndex
CREATE INDEX "CrawlerTask_type_idx" ON "CrawlerTask"("type");

-- CreateIndex
CREATE INDEX "CrawlerTask_status_idx" ON "CrawlerTask"("status");
