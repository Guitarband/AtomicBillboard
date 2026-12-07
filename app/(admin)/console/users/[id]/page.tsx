import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "../../../../../lib/db";
import { activityLabel, cachedSummary, requireAdmin } from "../../../../../lib/admin-console";
import { catalogue } from "../../../../../lib/intelligence/catalogue";
import { ConsoleTools } from "../../tools";

export const dynamic="force-dynamic";
export default async function UserDetail({params}:{params:Promise<{id:string}>}) {
  await requireAdmin();
  const {id}=await params;
  const user=await db.user.findUnique({where:{id},select:{name:true,email:true,role:true,emailVerified:true,createdAt:true,
    researchProfile:{select:{company:true,department:true,role:true,responsibilities:true,goal:true}},
    researchActivity:{orderBy:{occurredAt:"desc"},take:40,select:{id:true,path:true,search:true,occurredAt:true}},
    visits:{orderBy:{visitedAt:"desc"},take:20,select:{id:true,visitedAt:true,study:{select:{title:true}}}}}});
  if(!user) notFound();
  const summary=await cachedSummary(id);
  const profile=user.researchProfile;
  const records=user.researchActivity.map(event=>{
    const query=new URLSearchParams(event.path.split("?")[1]);
    return {...event,role:query.get("role"),node:query.get("node")};
  });
  const roles=records.some(r=>r.role)?(await catalogue().catch(()=>({roles:[]}))).roles:[];
  return <main className="content console-page"><Link href="/console">← User directory</Link>
    <h1>{user.name || user.email}</h1><dl className="console-profile">
      {Object.entries({Email:user.email,Company:profile?.company,Department:profile?.department,"Job title":profile?.role,
        Responsibilities:profile?.responsibilities,"Research goal":profile?.goal,"Access level":user.role,
        "Email verified":user.emailVerified?"Yes":"No",Joined:user.createdAt.toISOString().slice(0,10)}).map(([k,v])=><div key={k}><dt>{k}</dt><dd>{v || "Not provided"}</dd></div>)}
    </dl>
    <h2>Recent research activity</h2>
    {records.length ? <ul className="console-list">{records.map(r=>{
      const role=roles.find(item=>item.id===r.role);
      const step=r.node && role?.steps.find(s=>s.mapNodeId===r.node);
      return <li key={r.id}><span>{[activityLabel(r.path),role?.title,step && step.title,r.search].filter(Boolean).join(" · ")}</span><time>{r.occurredAt.toISOString().replace("T"," ").slice(0,16)} UTC</time></li>;
    })}</ul>:<p>No research activity recorded.</p>}
    <h2>Case studies viewed</h2>
    {user.visits.length?<ul className="console-list">{user.visits.map(v=><li key={v.id}>{v.study.title}<time>{v.visitedAt.toISOString().slice(0,10)}</time></li>)}</ul>:<p>No case study visits recorded.</p>}
    <h2>Interests and engagement</h2>
    {summary?<><p className="preline">{summary.details}</p><small>Saved {summary.createdAt.toISOString().slice(0,10)}</small></>:<p>Generate a summary of recorded research topics and a suggested follow-up.</p>}
    <ConsoleTools id={id} email={user.email} hasSummary={!!summary} enabled={!!process.env.OPENAI_API_KEY}/>
  </main>;
}
