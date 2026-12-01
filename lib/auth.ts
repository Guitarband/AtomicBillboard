import { randomInt } from "node:crypto";
import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { createAuthMiddleware, APIError } from "better-auth/api";
import { emailOTP } from "better-auth/plugins";
import { db } from "./db";
import { emailDomain, studentTrialDomain } from "./email-policy.mjs";

import { trustedAppOrigins } from "./auth-origins.mjs";

const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

export const auth = betterAuth({
  appName: "Atomic Billboard",
  baseURL: process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : process.env.BETTER_AUTH_URL,
  trustedOrigins: trustedAppOrigins(process.env),
  database: prismaAdapter(db, { provider: "postgresql", transaction: true }),
  plugins: [emailOTP({
    otpLength: 8,
    expiresIn: 600,
    allowedAttempts: 3,
    storeOTP: "hashed",
    generateOTP: () => Array.from({length:8}, () => alphabet[randomInt(alphabet.length)]).join(""),
    async sendVerificationOTP({email, otp}) {
      const localMailbox = process.env.NODE_ENV !== "production" && process.env.OTP_TEST_MAIL_URL;
      if (localMailbox && !/^http:\/\/127\.0\.0\.1:\d+\/mail$/.test(localMailbox)) throw new Error("Invalid test mailbox URL");
      if (!localMailbox && (!process.env.RESEND_API_KEY || !process.env.EMAIL_FROM)) throw new Error("Email delivery is not configured");
      const response = await fetch(localMailbox || "https://api.resend.com/emails", {
        method: "POST",
        headers: {"Content-Type":"application/json", ...(localMailbox ? {} : {Authorization:`Bearer ${process.env.RESEND_API_KEY}`})},
        body: JSON.stringify({from:process.env.EMAIL_FROM,to:[email],subject:"Your Billboard sign-in code",
          text:`Your Billboard code is ${otp}. It expires in 10 minutes.`}),
        signal: AbortSignal.timeout(10000),
      });
      if (!response.ok) throw new Error("Email delivery failed");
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
  }) },
});
