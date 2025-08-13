-- CreateTable
CREATE TABLE "Resume" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "userId" INTEGER NOT NULL,
    "title" TEXT NOT NULL DEFAULT '我的简历',
    "type" TEXT NOT NULL DEFAULT '51job',
    "isDefault" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    "personalInfo" TEXT NOT NULL,
    "jobIntention" TEXT NOT NULL,
    "education" TEXT NOT NULL,
    "workExperience" TEXT NOT NULL,
    "internshipExp" TEXT NOT NULL,
    "campusExp" TEXT NOT NULL,
    "certificates" TEXT NOT NULL,
    "skills" TEXT NOT NULL,
    "honors" TEXT NOT NULL,
    "portfolios" TEXT NOT NULL,
    "projects" TEXT NOT NULL,
    "personalAdvantage" TEXT,
    CONSTRAINT "Resume_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateIndex
CREATE INDEX "Resume_userId_idx" ON "Resume"("userId");

-- CreateIndex
CREATE INDEX "Resume_type_idx" ON "Resume"("type");

-- CreateIndex
CREATE INDEX "Resume_isDefault_idx" ON "Resume"("isDefault");
