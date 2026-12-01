import { z } from "zod";
import { saveIncident } from "../../../lib/error-log";

const report = z.object({
  id:z.string().uuid(), route:z.string().startsWith("/").max(256),
  message:z.string().max(1500), digest:z.string().max(128).optional()
});
export async function POST(request: Request) {
  if (request.headers.get("origin") !== new URL(request.url).origin) return new Response(null,{status:403});
  if (!request.headers.get("content-type")?.startsWith("application/json")) return new Response(null,{status:415});
  const raw = await request.text();
  if (raw.length > 8192) return new Response(null,{status:413});
  let data;
  try { data = report.parse(JSON.parse(raw)); } catch { return new Response(null,{status:400}); }
  try {
    const destination = await saveIncident({...data,source:"browser"},request.headers);
    return Response.json({id:data.id,destination});
  } catch { return new Response(null,{status:503}); }
}
