import { cookies, headers } from "next/headers";
import { Prisma } from "@prisma/client";
import { z } from "zod";
import { auth } from "../../../lib/auth";
import { db } from "../../../lib/db";

const batch = z.object({anonymousId:z.string().uuid(), events:z.array(z.object({
  id:z.string().uuid(), path:z.string().startsWith("/").max(1024),
  search:z.string().max(300).nullable(), occurredAt:z.string().datetime(),
})).max(40)});

export async function POST(request: Request) {
  if (request.headers.get("origin") !== new URL(request.url).origin) return new Response(null,{status:403});
  if ((await cookies()).get("tracking_opt_out")?.value === "1") return new Response(null,{status:204});
  const session = await auth.api.getSession({headers:await headers()});
  if (!session?.user.emailVerified) return new Response(null,{status:401});
  const raw = await request.text();
  if (raw.length > 60000) return new Response(null,{status:413});
  let data;
  try {data = batch.parse(JSON.parse(raw));}
  catch {return new Response(null,{status:400});}
  if (data.events.length) {
    const rows = data.events.map(event=>Prisma.sql`(${event.id}, ${data.anonymousId}, ${session.user.id}, ${event.path}, ${event.search}, ${new Date(event.occurredAt)})`);
    await db.$transaction([
      db.$executeRaw`UPDATE "User" SET "anonymousId" = ${data.anonymousId} WHERE "id" = ${session.user.id}`,
      db.$executeRaw(Prisma.sql`INSERT INTO "ResearchActivity" ("id", "anonymousId", "userId", "path", "search", "occurredAt")
      VALUES ${Prisma.join(rows)} ON CONFLICT ("id") DO NOTHING`),
    ]);
  }
  return new Response(null,{status:204});
}
