import test from "node:test";
import assert from "node:assert/strict";
import { sendVerificationOTP } from "../lib/otp-delivery.mjs";

const input = { email: "reader@example.edu", otp: "ABCDEFGH" };
const sender = "Billboard <sender@example.com>";
for (const provider of [undefined, "Resend", "Brevo"]) {
  test("OTP delivery with provider " + String(provider), async () => {
    const brevo = provider === "Brevo";
    await sendVerificationOTP(input, { EMAIL_PROVIDER: provider, EMAIL_FROM: sender,
      ...(brevo ? { BREVO_API_KEY: "key" } : { RESEND_API_KEY: "key" }) }, async (url, init) => {
      const body = JSON.parse(init.body);
      assert.equal(url, brevo ? "https://api.brevo.com/v3/smtp/email" : "https://api.resend.com/emails");
      assert.equal(init.headers[brevo ? "api-key" : "Authorization"], brevo ? "key" : "Bearer key");
      assert.deepEqual(body.to, brevo ? [{email: input.email}] : [input.email]);
      assert.deepEqual(brevo ? body.sender : body.from, brevo ? {name:"Billboard",email:"sender@example.com"} : sender);
      assert.ok((body.textContent || body.text).includes(input.otp));
      return new Response(null, {status:201});
    });
  });
}

test("unsupported provider fails before a delivery attempt", async () => {
  await assert.rejects(sendVerificationOTP(input, {EMAIL_PROVIDER:"unknown"}, assert.fail), /EMAIL_PROVIDER/);
});
