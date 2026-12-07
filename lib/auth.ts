import { sendVerificationOTP, sendWelcomeEmail } from "./otp-delivery.mjs";
import { randomInt, randomUUID } from "node:crypto";
import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { createAuthMiddleware, APIError } from "better-auth/api";
import { emailOTP } from "better-auth/plugins";
import { db } from "./db";
import { emailDomain, studentTrialDomain } from "./email-policy.mjs";

import { trustedAppOrigins } from "./auth-origins.mjs";

const registrations = new WeakSet<Request>();

const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

export const auth = betterAuth({
  appName: "Atomic Billboard",
  baseURL: process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : process.env.BETTER_AUTH_URL,
  trustedOrigins: trustedAppOrigins(process.env),
  database: prismaAdapter(db, { provider: "postgresql", transaction: true }),
  databaseHooks: { user: { create: { before: async user => ({
    data: { ...user, image: "https://api.dicebear.com/11.x/slice/svg?seed=" + randomUUID() }
  }), after: async (_user, ctx) => {
    if (ctx?.request) registrations.add(ctx.request);
  } } } },
  plugins: [emailOTP({
    otpLength: 8,
    expiresIn: 600,
    allowedAttempts: 3,
    storeOTP: "hashed",
    generateOTP: () => Array.from({length:8}, () => alphabet[randomInt(alphabet.length)]).join(""),
    async sendVerificationOTP(input, ctx) {
      const stored = await db.user.findUnique({where:{email:input.email},select:{name:true}});
      let supplied = "";
      try { supplied = decodeURIComponent(ctx?.request?.headers.get("x-billboard-name") || "").trim().slice(0,100); } catch { /* Invalid optional greeting. */ }
      await sendVerificationOTP({...input,name:stored?.name || supplied});
    },
  })],
  hooks: { before: createAuthMiddleware(async ctx => {
    if (ctx.path.includes("email-otp") && ctx.path !== "/email-otp/send-verification-otp" && ctx.path !== "/sign-in/email-otp") {
      throw APIError.fromStatus("NOT_FOUND");
    }
    if (ctx.path !== "/email-otp/send-verification-otp" && ctx.path !== "/sign-in/email-otp") return;
    if (ctx.path === "/email-otp/send-verification-otp" && ctx.body?.type !== "sign-in") throw APIError.fromStatus("BAD_REQUEST");
    const email = typeof ctx.body?.email === "string" ? ctx.body.email.trim().toLowerCase() : "";
    const domain = emailDomain(email);
    if (!domain || (!studentTrialDomain(domain) && !await db.approvedDomain.findUnique({where:{domain}}))) {
      throw APIError.fromStatus("BAD_REQUEST", {message:"Use an eligible work or school email address."});
    }
  }), after: createAuthMiddleware(async ctx => {
    const session = ctx.context.newSession;
    if (ctx.path !== "/sign-in/email-otp" || !ctx.request || !registrations.delete(ctx.request) || !session) return;
    const origin = process.env.VERCEL_ENV === "production" && process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? "https://"+process.env.VERCEL_PROJECT_PRODUCTION_URL : ctx.context.baseURL;
    try { await sendWelcomeEmail({email:session.user.email,name:session.user.name,origin}); }
    catch { console.error("Welcome email delivery failed"); }
  }) },
});
