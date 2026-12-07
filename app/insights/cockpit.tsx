"use client";
import { BillboardSelect } from "../ui/billboard-select";

import { useMeasureChange } from "./use-measure-change";
import { OversightChart } from "./oversight-chart";
import Link from "next/link";
import { useState } from "react";
import type { DepartmentSummary } from "../../lib/intelligence/portfolio";
import "./cockpit.css";

const fmt = (n: number) => n.toLocaleString("en-US");
const bandLabels = ["Strong · 80–100%", "Substantial · 60–<80%", "Partial · 40–<60%", "Limited · below 40%"];
const mean = (d: DepartmentSummary) => d.scored ? d.sum / d.scored : -1;

export function Cockpit({ departments, sample }: {departments: DepartmentSummary[]; sample: boolean}) {
  const [area, setArea] = useState("");
  const [selected, setSelected] = useState("");
  const [order, setOrder] = useState("steps");
  const [all, setAll] = useState(false);
  const industry = departments.filter(d=>!area || d.area === area);
  const ranked = [...industry].sort((a,b)=>(order === "steps" ? b.steps-a.steps : mean(b)-mean(a)) || a.name.localeCompare(b.name));
  const focus = industry.find(d=>d.id === selected);
  const scope = focus ? [focus] : industry;
  const total = (key: "steps"|"roles"|"protected"|"sum"|"scored") => scope.reduce((n,d)=>n+d[key],0);
  const scored = total("scored"), steps = total("steps");
  const bands = bandLabels.map((_,i)=>scope.reduce((n,d)=>n+d.bands[i],0));
  const score = scored ? total("sum") / scored : null;
  const summaryRef = useMeasureChange(JSON.stringify([area, selected]));
  const largest = scope.flatMap(d=>d.largest).sort((a,b)=>b.steps-a.steps || a.title.localeCompare(b.title) || a.id.localeCompare(b.id)).slice(0,5);
  const select = (id:string) => setSelected(old=>old===id ? "" : id);
  return <div className="cockpit">
    <div className="cockpit-scope"><label>Industry<BillboardSelect value={area} onValueChange={next =>{setArea(next);setSelected("");setAll(false);}}>
      <option value="">All industries</option>{[...new Set(departments.map(d=>d.area))].sort().map(a=><option key={a}>{a}</option>)}</BillboardSelect></label>
      {focus && <button onClick={()=>setSelected("")}>Clear department</button>}</div>
    <section className="portfolio-summary"><div><h2>{focus?.name || area || "Enterprise portfolio"}</h2>
      <dl ref={summaryRef}>{Object.entries({"Role profiles":total("roles"),"Atomic steps":steps,"Strong candidates":bands[0],"Protected steps":total("protected")}).map(([k,v])=><div key={k}><dt>{k}</dt><dd>{fmt(v)}</dd></div>)}</dl></div>
      <div className="score-dial"><svg aria-hidden="true" viewBox="0 0 100 100"><circle cx="50" cy="50" r="44"/><circle cx="50" cy="50" r="44" pathLength="100" strokeDasharray={(score??0)+" 100"}/></svg>
        <strong>{score===null?"—":score.toFixed(1)+"%"}</strong></div><p>Mean AI propensity across {fmt(scored)} scored steps. {fmt(steps-scored)} unscored.</p></section>
    <section className="opportunity"><header><h2>Department opportunity map</h2><label>Rank by<BillboardSelect value={order} onValueChange={next =>setOrder(next)}><option value="steps">Atomic steps</option><option value="mean">Mean AI propensity</option></BillboardSelect></label></header>
      <div className="opportunity-grid">{(all?ranked:ranked.slice(0,8)).map(d=><button key={d.id} aria-pressed={selected===d.id} onClick={()=>select(d.id)}>
        <strong>{d.name}</strong><small>{d.area}</small><span>{fmt(d.steps)} steps · {d.scored?mean(d).toFixed(1)+"% propensity":"Unscored"}</span></button>)}</div>
      {ranked.length>8 && <button className="link" onClick={()=>setAll(!all)}>{all?"Show fewer departments":"Show all "+ranked.length+" departments"}</button>}</section>
    <div className="cockpit-charts"><OversightChart departments={industry} selected={selected} onSelect={setSelected}/>
      <section><h2>AI propensity distribution</h2><p>{focus?.name || area || "All industries"} · {fmt(scored)} scored steps</p>
      <div className="band-chart">{bandLabels.map((band,i)=><div key={band}><span>{band}</span><strong>{fmt(bands[i])}</strong><meter aria-label={band} min={0} max={scored||1} value={bands[i]}/></div>)}</div></section></div>
    <section><h2>Largest role profiles</h2><p>Ranked by atomic steps in the selected scope.</p>
      {largest.map(r=><Link className="cockpit-role" key={r.id} href={"/insights/scores?"+new URLSearchParams({role:r.id,...(sample?{sample:"1"}:{})})}><strong>{r.title}</strong><span>{r.grade} · {fmt(r.steps)} steps</span></Link>)}
      {!largest.length && <p>No role profiles in this scope.</p>}</section>
  </div>;
}
