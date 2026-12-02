ALTER TABLE "ResearchProfile"
  ADD COLUMN "company" TEXT,
  ADD COLUMN "responsibilities" TEXT,
  ADD COLUMN "goal" TEXT;
UPDATE "User" SET "image" = 'https://api.dicebear.com/11.x/slice/svg?seed=' || gen_random_uuid()::text
WHERE "image" IS NULL;
