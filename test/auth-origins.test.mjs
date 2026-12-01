import assert from "node:assert/strict";
import test from "node:test";
import { trustedAppOrigins } from "../lib/auth-origins.mjs";

test("Vercel aliases and the configured custom domain are exact trusted origins", () => {
  const origins = trustedAppOrigins({ VERCEL_URL: "deployment.example", VERCEL_BRANCH_URL: "branch.example",
    VERCEL_PROJECT_PRODUCTION_URL: "production.example", BETTER_AUTH_URL: "https://custom.example/" });
  assert.deepEqual(origins.sort(), ["https://branch.example","https://custom.example","https://deployment.example","https://production.example"]);
});

test("localhost is available for development and wildcard aliases are excluded", () => {
  assert.deepEqual(trustedAppOrigins({ BETTER_AUTH_URL: "http://localhost:3000" }), ["http://localhost:3000"]);
  assert.deepEqual(trustedAppOrigins({ VERCEL_URL: "app.example", BETTER_AUTH_URL: "http://localhost:3000" }), ["https://app.example"]);
  assert.deepEqual(trustedAppOrigins({ BETTER_AUTH_URL: "https://*.vercel.app" }), []);
});
