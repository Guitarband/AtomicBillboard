import "server-only";
import { notFound } from "next/navigation";
import { db } from "./db";
import { researchSession } from "./research-profile";
import { topics, toolsIndex } from "./intelligence/model";

export async function requireAdmin() {
  const session = await researchSession();
  if (!session?.user.emailVerified) notFound();
  const user = await db.user.findUnique({where:{id:session.user.id},select:{id:true,role:true}});
  if (user?.role !== "admin") notFound();
  return user.id;
}

export function cachedSummary(targetId:string) {
  return db.auditEvent.findFirst({where:{targetId,action:"console.interests"},orderBy:{createdAt:"desc"},select:{details:true,createdAt:true}});
}

export function activityLabel(path:string) {
  const url = new URL("https://billboard.invalid/" + path.replace(/^\/+/, ""));
  const tool = toolsIndex.find(([id])=>url.pathname === "/insights/"+id);
  if (tool) return tool[1];
  if (url.pathname === "/") return [url.searchParams.get("sector"),url.searchParams.get("domain")].filter(Boolean).join(" / ") || "Home";
  if (url.pathname.startsWith("/cases/")) return "Case study";
  return url.pathname.split("/").filter(Boolean)[0] || "Home";
}

export async function interestSignals(userId:string) {
  const [events,visits]=await Promise.all([
    db.researchActivity.findMany({where:{userId},orderBy:{occurredAt:"desc"},take:100,select:{path:true,search:true}}),
    db.visit.findMany({where:{userId},orderBy:{visitedAt:"desc"},take:50,select:{study:{select:{title:true}}}})
  ]);
  const counts=new Map<string,number>();
  const count=(key:string)=>counts.set(key,(counts.get(key)||0)+1);
  for(const event of events) {
    const tool=toolsIndex.find(([id])=>event.path.split("?")[0]==="/insights/"+id);
    if(tool) count(tool[1]);
  }
  for(const text of [...events.map(e=>[e.search,activityLabel(e.path)].join(" ")),...visits.map(v=>v.study.title)]) {
    for(const topic of topics) if(topic.terms.some(term=>text.toLowerCase().includes(term))) count(topic.title);
  }
  return Object.fromEntries(counts);
}
