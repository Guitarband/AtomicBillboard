import { z } from "zod";
import { db } from "../../../lib/db";
import { researchSession } from "../../../lib/research-profile";

const fields = z.object({
  name: z.string().trim().min(1).max(100),
  company: z.string().trim().min(1).max(120),
  responsibilities: z.string().trim().min(1).max(500),
  goal: z.string().trim().max(200),
  role: z.string().trim().min(1).max(100),
  department: z.string().trim().min(1).max(100),
});

export async function POST(request: Request) {
  if (request.headers.get("origin") !== new URL(request.url).origin) return new Response(null,{status:403});
  const session = await researchSession();
  if (!session?.user.emailVerified) return new Response(null,{status:401});
  const result = fields.safeParse(await request.json().catch(()=>null));
  if (!result.success) return new Response(null,{status:400});
  const {name,role,department,company,responsibilities,goal} = result.data;
  await db.$transaction([
    db.user.update({where:{id:session.user.id},data:{name}}),
    db.$executeRaw`INSERT INTO "ResearchProfile" ("userId","name","role","department","company","responsibilities","goal")
    VALUES (${session.user.id},${name},${role},${department},${company},${responsibilities},${goal}) ON CONFLICT ("userId")
    DO UPDATE SET "name"=EXCLUDED."name","role"=EXCLUDED."role","department"=EXCLUDED."department","company"=EXCLUDED."company",
    "responsibilities"=EXCLUDED."responsibilities","goal"=EXCLUDED."goal"`
  ]);
  return new Response(null,{status:204});
}
