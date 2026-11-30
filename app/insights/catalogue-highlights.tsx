import Link from "next/link";
import { catalogue } from "../../lib/intelligence/catalogue";
import { sharedSteps, type Profile } from "../../lib/intelligence/model";

function gradePair(roles: Profile[]) {
  const families = new Map<string, Map<string, Profile>>();
  for (const role of roles) {
    if (!role.grade || !role.steps.length) continue;
    const key = JSON.stringify([role.area, role.department, role.family]);
    const grades = families.get(key) ?? new Map<string, Profile>();
    if (!grades.has(role.grade)) grades.set(role.grade, role);
    families.set(key, grades);
  }
  const family = [...families.values()].sort((a,b)=>b.size-a.size)[0];
  if (!family || family.size < 2) return;
  const profiles = [...family.values()].sort((a,b)=>a.grade.localeCompare(b.grade,"en",{numeric:true}));
  return [profiles[0], profiles[profiles.length-1]];
}

export async function CatalogueHighlights() {
  let data;
  try { data = await catalogue(); }
  catch { return <p role="status">Catalogue highlights are temporarily unavailable.</p>; }
  const pair = gradePair(data.roles);
  const pattern = sharedSteps(data.roles)[0];
  const source = data.sample ? "Sample catalogue" : "Catalogue";
  return <div className="dashboard-highlights">
    {pair && <section><h2>Compare grades</h2><p>{pair[0].family} · {pair[0].department}</p>
      <dl className="highlight-measures">{pair.map(role=><div key={role.id}><dt>{role.grade} · recorded steps</dt><dd>{role.steps.length.toLocaleString("en-US")}</dd></div>)}</dl>
      <Link href={"/compare?"+new URLSearchParams({sector:pair[0].area,domain:pair[0].department,family:pair[0].family,left:pair[0].id,right:pair[1].id,...(data.sample?{sample:"1"}:{})})}>Compare these profiles →</Link><small>{source}</small></section>}
    {pattern && <section><h2>Work shared across roles</h2><p>{pattern.rows[0].step.title}</p>
      <dl className="highlight-measures"><div><dt>Role families</dt><dd>{pattern.reach}</dd></div><div><dt>Recorded occurrences</dt><dd>{pattern.rows.length.toLocaleString("en-US")}</dd></div></dl>
      <Link href={"/insights/reuse?"+new URLSearchParams({q:pattern.rows[0].step.title.trim().replace(/\s+/g," "),...(data.sample?{sample:"1"}:{})})}>Explore this pattern →</Link><small>{source}</small></section>}
  </div>;
}
