import Link from "next/link";
import { catalogue } from "../../lib/intelligence/catalogue";
import { matchWorkflows, roleUrl } from "../../lib/intelligence/model";
import type { ResearchProfile } from "../../lib/research-profile";

export async function ProfileMatches({profile}:{profile:ResearchProfile}) {
  const brief=[profile.role,profile.department,profile.responsibilities,profile.goal].filter(Boolean).join(" ");
  const stop=new Set(["the","and","our","for","with","that","from","work","working","help","would","like","have","into","what","team"]);
  const terms=[...new Set((brief.toLowerCase().match(/[a-z0-9]{3,}/g)||[]).filter(t=>!stop.has(t)))];
  let data;
  try {data=await catalogue();} catch {return <p>Role suggestions are temporarily unavailable.</p>;}
  const families=new Set<string>();
  const matches=matchWorkflows(data.roles,terms).filter(m=>{
    if(families.has(m.role.family)) return false;
    families.add(m.role.family);return true;
  }).slice(0,3);
  return <section className="profile-matches"><h2>Suggested for your work</h2>
    <p>Workflows matched to your role, responsibilities and corporate interests.{data.sample && " Showing the sample catalogue."}</p>
    {matches.length ? <ul>{matches.map(m=>{
      const step=m.steps.find(s=>terms.some(t=>s.title.toLowerCase().includes(t))) || m.steps[0];
      return <li key={m.role.id}><strong>{m.role.title}</strong><span>{m.flow}</span>
        <Link href={roleUrl(m.role,data.sample)+(step.mapNodeId?"&node="+encodeURIComponent(step.mapNodeId):"")}>{step.title} →</Link></li>;
    })}</ul> : <p>No matching workflows yet. Try a more specific task in your profile.</p>}
    <Link href="/profile/interests">Update corporate interests</Link>
  </section>;
}
