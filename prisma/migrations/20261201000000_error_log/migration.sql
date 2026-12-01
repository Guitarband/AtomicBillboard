CREATE TABLE "ErrorLog" (
  "id" TEXT PRIMARY KEY,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "userId" TEXT,
  "source" TEXT NOT NULL,
  "route" TEXT NOT NULL,
  "digest" TEXT,
  "message" TEXT NOT NULL,
  "userAgent" TEXT NOT NULL,
  "device" TEXT NOT NULL
);
CREATE INDEX "ErrorLog_createdAt_idx" ON "ErrorLog"("createdAt");
CREATE INDEX "ErrorLog_digest_idx" ON "ErrorLog"("digest");
