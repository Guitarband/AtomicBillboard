import Link from "next/link";
import { eligible, minutes, protectedStep, roleUrl, type Profile } from "../../lib/intelligence/model";
import { insightLink } from "./discovery";

export function Workload({ role, sample }: {role: Profile; sample: boolean}) {
  const workflows = new Map<string, Profile["steps"]>();
  for (const step of role.steps) {
    const group = workflows.get(step.flowId) ?? [];
    group.push(step);
    workflows.set(step.flowId, group);
  }
  const rows = [...workflows].map(([id, steps]) => ({
    id, title: steps[0].flow, count: steps.length, minutes: steps.reduce((sum, step)=>sum+minutes(step),0),
    protected: steps.filter(protectedStep).length, candidates: steps.filter(step=>eligible(step)).length,
  })).sort((a,b)=>b.minutes-a.minutes);
  return <section><h2>Workload by workflow</h2>
    <p>Minutes use the adoption model’s default estimates per step, assuming each recorded step runs once. Use case volumes and measured timings in the adoption model for an operating scenario.</p>
    {!rows.length ? <p>No atomic steps are recorded for this profile.</p> : <div className="table-scroll"><table>
      <thead><tr>{["Workflow","Atomic steps","Estimated minutes","Protected steps","Assistance candidates"].map(label=><th scope="col" key={label}>{label}</th>)}</tr></thead>
      <tbody>{rows.map(row=><tr key={row.id}>
        <th scope="row"><Link href={insightLink("impact",{role:role.id,flow:row.id,sample:sample?"1":undefined})}>{row.title}</Link></th>
        <td>{row.count}</td><td><strong>{row.minutes}</strong> <meter aria-label={"Estimated minutes for "+row.title} value={row.minutes} max={rows[0].minutes}/></td>
        <td>{row.protected}</td><td>{row.candidates}</td>
      </tr>)}</tbody></table></div>}
    <Link href={roleUrl(role,sample)}>Explore the role’s tasks</Link>
  </section>;
}
