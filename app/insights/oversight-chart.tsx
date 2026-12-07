"use client";
import { BillboardSelect } from "../ui/billboard-select";

import type { DepartmentSummary } from "../../lib/intelligence/portfolio";

const ticks = (end: number) => Array.from({length:5},(_,i)=>end*i/4);
const percent = (value: number) => value.toFixed(1)+"%";
export function OversightChart({departments,selected,onSelect}: {
  departments: DepartmentSummary[]; selected: string; onSelect: (id:string)=>void;
}) {
  const points = departments.filter(d=>d.scored>0 && d.steps>0).map(d=>({
    ...d, propensity:d.sum/d.scored, oversight:100*d.protected/d.steps,
  }));
  const maxSteps = Math.max(1,...points.map(d=>d.steps));
  const yMax = Math.min(100,Math.max(4,Math.ceil(Math.max(0,...points.map(d=>d.oversight))/4)*4));
  const focus = points.find(d=>d.id===selected);
  return <section className="oversight-panel"><h2>Opportunity and oversight</h2>
    <p>Bubble size reflects atomic step count. Select a department to inspect its profile.</p>
    {points.length ? <>
      <label>Department in chart<BillboardSelect value={focus?.id ?? ""} onValueChange={next =>onSelect(next)}>
        <option value="">All departments</option>
        {points.map(d=><option key={d.id} value={d.id}>{d.name} · {d.area}</option>)}
      </BillboardSelect></label>
      <div className="axis-label">Protected steps (%)</div>
      <div className="bubble-chart">
        {ticks(yMax).map(value=><div key={value} className="bubble-gridline" style={{bottom:100*value/yMax+"%"}} aria-hidden="true"><span>{value}</span></div>)}
        {[...points].sort((a,b)=>b.steps-a.steps).map(d=>{
          const diameter=12+20*Math.sqrt(d.steps/maxSteps);
          const label=d.name+" · "+percent(d.propensity)+" propensity · "+percent(d.oversight)+" protected";
          return <button type="button" key={d.id} style={{left:d.propensity+"%",bottom:100*d.oversight/yMax+"%",width:diameter,height:diameter}}
            title={label} aria-label={label} aria-pressed={selected===d.id} onClick={()=>onSelect(selected===d.id?"":d.id)}/>;
        })}
      </div>
      <div className="bubble-ticks" aria-hidden="true">{ticks(100).map(value=><span key={value}>{value}</span>)}</div>
      <p className="bubble-caption">Mean AI propensity (%)</p>
      <p className="bubble-selection" aria-live="polite">{focus
        ? <><strong>{focus.name}</strong> · {percent(focus.propensity)} propensity · {percent(focus.oversight)} protected · {focus.steps.toLocaleString("en-US")} steps</>
        : <>{points.length} departments with scored steps</>}</p>
    </> : <p>No scored steps are available in this scope.</p>}
  </section>;
}
