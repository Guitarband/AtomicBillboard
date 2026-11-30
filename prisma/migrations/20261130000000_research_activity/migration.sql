ALTER TABLE "User" ADD COLUMN "anonymousId" TEXT;

CREATE TABLE "ResearchActivity" (
  "id" TEXT PRIMARY KEY,
  "anonymousId" TEXT NOT NULL,
  "userId" TEXT REFERENCES "User"("id") ON DELETE CASCADE,
  "path" TEXT NOT NULL,
  "search" TEXT,
  "occurredAt" TIMESTAMP(3) NOT NULL
);
CREATE INDEX "ResearchActivity_anonymousId_idx" ON "ResearchActivity"("anonymousId");
CREATE INDEX "ResearchActivity_userId_occurredAt_idx" ON "ResearchActivity"("userId","occurredAt");
