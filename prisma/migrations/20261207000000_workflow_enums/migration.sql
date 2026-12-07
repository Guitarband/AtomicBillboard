-- Fail before changing a column if production contains a value outside its defined workflow.
DO $$ BEGIN
  IF EXISTS (SELECT 1 FROM "User" WHERE "role" NOT IN ('reader','contributor','editor','admin'))
    OR EXISTS (SELECT 1 FROM "OrganisationMember" WHERE "role" NOT IN ('contributor','admin'))
    OR EXISTS (SELECT 1 FROM "PublisherApplication" WHERE "status" NOT IN ('pending','approved','rejected'))
    OR EXISTS (SELECT 1 FROM "CaseStudy" WHERE "status" NOT IN ('draft','submitted','changes_requested','published'))
    OR EXISTS (SELECT 1 FROM "Correction" WHERE "status" NOT IN ('submitted','approved','rejected')) THEN
    RAISE EXCEPTION 'Unknown role or workflow status found; inspect existing values before applying this migration';
  END IF;
END $$;

CREATE TYPE "UserRole" AS ENUM ('reader','contributor','editor','admin');
CREATE TYPE "OrganisationRole" AS ENUM ('contributor','admin');
CREATE TYPE "PublisherApplicationStatus" AS ENUM ('pending','approved','rejected');
CREATE TYPE "CaseStudyStatus" AS ENUM ('draft','submitted','changes_requested','published');
CREATE TYPE "CorrectionStatus" AS ENUM ('submitted','approved','rejected');

ALTER TABLE "User" ALTER COLUMN "role" DROP DEFAULT;
ALTER TABLE "User" ALTER COLUMN "role" TYPE "UserRole" USING "role"::"UserRole";
ALTER TABLE "User" ALTER COLUMN "role" SET DEFAULT 'reader'::"UserRole";
ALTER TABLE "OrganisationMember" ALTER COLUMN "role" DROP DEFAULT;
ALTER TABLE "OrganisationMember" ALTER COLUMN "role" TYPE "OrganisationRole" USING "role"::"OrganisationRole";
ALTER TABLE "OrganisationMember" ALTER COLUMN "role" SET DEFAULT 'contributor'::"OrganisationRole";
ALTER TABLE "PublisherApplication" ALTER COLUMN "status" DROP DEFAULT;
ALTER TABLE "PublisherApplication" ALTER COLUMN "status" TYPE "PublisherApplicationStatus" USING "status"::"PublisherApplicationStatus";
ALTER TABLE "PublisherApplication" ALTER COLUMN "status" SET DEFAULT 'pending'::"PublisherApplicationStatus";
ALTER TABLE "CaseStudy" ALTER COLUMN "status" DROP DEFAULT;
ALTER TABLE "CaseStudy" ALTER COLUMN "status" TYPE "CaseStudyStatus" USING "status"::"CaseStudyStatus";
ALTER TABLE "CaseStudy" ALTER COLUMN "status" SET DEFAULT 'draft'::"CaseStudyStatus";
ALTER TABLE "Correction" ALTER COLUMN "status" DROP DEFAULT;
ALTER TABLE "Correction" ALTER COLUMN "status" TYPE "CorrectionStatus" USING "status"::"CorrectionStatus";
ALTER TABLE "Correction" ALTER COLUMN "status" SET DEFAULT 'submitted'::"CorrectionStatus";
