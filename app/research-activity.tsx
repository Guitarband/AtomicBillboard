"use client";
import { useEffect } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { authClient } from "../lib/auth-client";

const queueKey = "billboard.research.queue";
const ownerKey = "billboard.research.owner";
const browserKey = "billboard.research.browser";
type EventRecord = {id:string; path:string; search:string|null; occurredAt:string};
let lastView = "";
function queued(): EventRecord[] {
  return JSON.parse(localStorage.getItem(queueKey) || "[]");
}
export function ResearchActivity({enabled}: {enabled:boolean}) {
  const path=usePathname(), params=useSearchParams(), query=params.toString();
  const {data:session,isPending}=authClient.useSession();
  const account=session?.user.id;
  useEffect(()=>{
    async function record() {
      if ((localStorage.getItem("billboard.tracking") ?? (enabled ? "on" : "off")) === "off") {
        localStorage.removeItem(queueKey);
        localStorage.removeItem(browserKey);
        return;
      }
      if (isPending) return;
      const previousAccount=localStorage.getItem(ownerKey);
      if (previousAccount && previousAccount !== account) {
        localStorage.removeItem(queueKey);
        localStorage.removeItem(browserKey);
        localStorage.removeItem(ownerKey);
        lastView="";
      }
      if (account) localStorage.setItem(ownerKey,account);
      const signature=path+"?"+query;
      if (signature!==lastView && !path.startsWith("/console") && !path.startsWith("/account") && !path.includes("password")) {
        lastView=signature;
        const searchParams=new URLSearchParams(query);
        const search=(searchParams.get("q") || searchParams.get("same"))?.slice(0,300) || null;
        for (const key of [...searchParams.keys()]) if (!["sector","domain","role","node","flow"].includes(key)) searchParams.delete(key);
        const location=path+(searchParams.size?"?"+searchParams:"");
        const event={id:crypto.randomUUID(),path:location.slice(0,1024),search,occurredAt:new Date().toISOString()};
        localStorage.setItem(queueKey,JSON.stringify([...queued(),event].slice(-40)));
      }
      const events=queued();
      if (!events.length) return;
      const anonymousId=localStorage.getItem(browserKey) || crypto.randomUUID();
      localStorage.setItem(browserKey,anonymousId);
      if (!account) return;
      const response=await fetch("/api/research-activity",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({anonymousId,events})});
      if (response.ok && localStorage.getItem(browserKey)===anonymousId) {
        const sent=new Set(events.map(event=>event.id));
        localStorage.setItem(queueKey,JSON.stringify(queued().filter(event=>!sent.has(event.id))));

      }
    }
    void record().catch(()=>{});
  },[path,query,account,enabled,isPending]);
  return null;
}
