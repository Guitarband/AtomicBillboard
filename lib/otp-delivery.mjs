import { otpEmail, welcomeEmail } from "./email-templates.mjs";

export function sendVerificationOTP(input, env = process.env, send = fetch) {
  return deliver(input.email, otpEmail(input), env, send);
}

export function sendWelcomeEmail({email,name,origin}, env = process.env, send = fetch) {
  return deliver(email, welcomeEmail(name,origin), env, send);
}

async function deliver(email, {subject,text,html}, env, send) {
  const mailbox = env.NODE_ENV !== "production" && env.OTP_TEST_MAIL_URL;
  const provider = env.EMAIL_PROVIDER?.trim().toLowerCase() || "resend";
  let url;
  const headers = { "Content-Type": "application/json" };
  let body = { from: env.EMAIL_FROM, to: [email], subject, text, html };

  if (mailbox) {
    if (!/^http:\/\/127\.0\.0\.1:\d+\/mail$/.test(mailbox)) throw new Error("Invalid test mailbox URL");
    url = mailbox;
  } else if (provider === "brevo") {
    if (!env.BREVO_API_KEY) throw new Error("BREVO_API_KEY is required for Brevo");
    const sender = env.EMAIL_FROM?.trim().match(/^(?:(.*?)\s*<([^<>\s@]+@[^<>\s@]+)>|([^<>\s@]+@[^<>\s@]+))$/);
    if (!sender) throw new Error("Set EMAIL_FROM to an email address or Name <address>");
    url = "https://api.brevo.com/v3/smtp/email";
    headers["api-key"] = env.BREVO_API_KEY;
    body = { sender: { name: sender[1]?.trim() || "Atomic Billboard", email: sender[2] || sender[3] },
      to: [{ email }], subject, textContent: text, htmlContent: html };
  } else if (provider === "resend") {
    if (!env.RESEND_API_KEY || !env.EMAIL_FROM) throw new Error("Resend delivery is not configured");
    url = "https://api.resend.com/emails";
    headers.Authorization = `Bearer ${env.RESEND_API_KEY}`;
  } else {
    throw new Error("EMAIL_PROVIDER must be Brevo or Resend");
  }

  const response = await send(url, { method: "POST", headers, body: JSON.stringify(body), signal: AbortSignal.timeout(10000) });
  if (!response.ok) throw new Error(`Email delivery failed (${mailbox ? "local mailbox" : provider}, HTTP ${response.status})`);
}
