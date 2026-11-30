import { protectedStep, type Profile } from "./model";

export function summariseDepartments(roles: Profile[]) {
  const groups = new Map<string, {
    id: string; area: string; name: string; roles: number; steps: number; protected: number;
    sum: number; bands: number[]; largest: {id: string; title: string; grade: string; steps: number}[];
  }>();
  for (const role of roles) {
    const id = JSON.stringify([role.area, role.department]);
    const group = groups.get(id) ?? {id, area: role.area, name: role.department, roles: 0, steps: 0,
      protected: 0, sum: 0, bands: [0,0,0,0], largest: []};
    group.roles++;
    group.steps += role.steps.length;
    for (const step of role.steps) {
      if (protectedStep(step)) group.protected++;
      if (step.score === null) continue;
      group.sum += step.score;
      group.bands[step.score >= 80 ? 0 : step.score >= 60 ? 1 : step.score >= 40 ? 2 : 3]++;
    }
    group.largest.push({id: role.id, title: role.title, grade: role.grade, steps: role.steps.length});
    groups.set(id, group);
  }
  return [...groups.values()].map(g => ({
    ...g, scored: g.bands.reduce((n,v)=>n+v,0),
    largest: g.largest.sort((a,b)=>b.steps-a.steps || a.title.localeCompare(b.title) || a.id.localeCompare(b.id)).slice(0,5),
  }));
}

export type DepartmentSummary = ReturnType<typeof summariseDepartments>[number];
