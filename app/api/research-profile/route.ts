import { z } from "zod";
import { db } from "../../../lib/db";
import { researchSession } from "../../../lib/research-profile";

const fields = z.object({
  name: z.string().trim().min(1).max(100),
  role: z.string().trim().min(1).max(100),
  department: z.string().trim().min(1).max(100),
});

export async function POST(request: Request) {
  if (request.headers.get("origin") !== new URL(request.url).origin) return new Response(null,{status:403});
  const session = await researchSession();
  if (!session?.user.emailVerified) return new Response(null,{status:401});
  const result = fields.safeParse(await request.json().catch(()=>null));
  if (!result.success) return new Response(null,{status:400});
  const {name,role,department} = result.data;
  await db.$executeRaw`INSERT INTO "ResearchProfile" ("userId","name","role","department")
    VALUES (${session.user.id},${name},${role},${department}) ON CONFLICT ("userId")
    DO UPDATE SET "name"=EXCLUDED."name","role"=EXCLUDED."role","department"=EXCLUDED."department"`;
  return new Response(null,{status:204});
}
