import { db } from "./db";
import { auth } from "./auth";

export async function saveIncident(input: {
  id: string; source: "server" | "browser"; route: string; message: string; digest?: string;
}, headers: Headers) {
  const session = await auth.api.getSession({headers}).catch(() => null);
  const agent = (headers.get("user-agent") || "").slice(0,512);
  const device = /ipad|tablet/i.test(agent) ? "tablet" : /mobile|android|iphone/i.test(agent) ? "mobile" : agent ? "desktop or other" : "unknown";
  const route = input.route.split(/[?#]/)[0].replace(/^(\/s\/).+/, "$1[link]").slice(0,256);
  const message = input.message
    .replace(/\b(?:https?|postgres(?:ql)?):\/\/\S+/gi,"[URL]")
    .replace(/\b[^\s@]+@[^\s@]+\b/g,"[email]")
    .replace(/\b(password|token|secret|authorization|cookie|otp)\s*[:=]\s*[^\s,;]+/gi,"$1=[redacted]")
    .slice(0,1500);
  await db.$executeRaw`INSERT INTO "ErrorLog" ("id","userId","source","route","message","digest","userAgent","device")
    VALUES (${input.id},${session?.user.id ?? null},${input.source},${route},${message},${input.digest?.slice(0,128) ?? null},${agent},${device})
    ON CONFLICT ("id") DO NOTHING`;
  return session ? "/dashboard" : "/";
}
