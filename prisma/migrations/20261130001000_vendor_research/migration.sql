CREATE TABLE "VendorAgent" (
  "sourceRow" INTEGER PRIMARY KEY, "vendor" TEXT NOT NULL, "function" TEXT NOT NULL,
  "subprocess" TEXT, "name" TEXT NOT NULL, "description" TEXT, "type" TEXT, "product" TEXT,
  "availability" TEXT, "basis" TEXT, "source" TEXT
);
CREATE INDEX "VendorAgent_vendor_idx" ON "VendorAgent"("vendor");
CREATE INDEX "VendorAgent_function_idx" ON "VendorAgent"("function");

CREATE TABLE "VendorApplication" (
  "sourceRow" INTEGER PRIMARY KEY, "domain" TEXT NOT NULL, "vendor" TEXT NOT NULL,
  "product" TEXT, "agents" TEXT, "tasks" TEXT, "maturity" TEXT, "basis" TEXT
);
CREATE INDEX "VendorApplication_vendor_idx" ON "VendorApplication"("vendor");
CREATE INDEX "VendorApplication_domain_idx" ON "VendorApplication"("domain");
