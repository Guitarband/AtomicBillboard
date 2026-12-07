import { BillboardSelect } from "../ui/billboard-select";
import type { ResearchProfile } from "../../lib/research-profile";
import { ResearchSearch } from "./research-search";
import Link from "next/link";
import {
  average,
  eligible,
  matchWorkflows,
  pct,
  protectedStep,
  roleUrl,
  topics,
  type Profile,
  sharedSteps,
} from "../../lib/intelligence/model";
export type Params = Record<string, string | undefined>;
export function insightLink(view: string, params: Params = {}) {
  const search = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) if (v) search.set(k, v);
  return "/insights/" + view + (search.size ? "?" + search : "");
}
type Props = { roles: Profile[]; params: Params; sample: boolean };
function uniqueRoles(
  matches: ReturnType<typeof matchWorkflows>,
  limit: number,
) {
  const used = new Set<string>();
  return matches
    .filter((m) => {
      if (used.has(m.role.family)) return false;
      used.add(m.role.family);
      return true;
    })
    .slice(0, limit);
}
export function Planner({ roles, params, sample, preview, signIn, context }: Props & {preview: boolean; signIn: string; context?: ResearchProfile}) {
  const brief = (params.q || "").trim().slice(0, 300);
  const words =
    brief
      .toLowerCase()
      .match(/[a-z0-9]{3,}/g)
      ?.filter(
        (t) =>
          ![
            "reduce",
            "improve",
            "shorten",
            "the",
            "faster",
            "need",
            "with",
            "and",
            "more",
            "want",
            "our",
            "steps",
            "speed",
            "work",
            "help",
          ].includes(t),
      ) || [];
  const topic =
    topics.find((t) => t.title.toLowerCase() === brief.toLowerCase()) ??
    topics
      .map((t) => ({
        t,
        n: t.terms.filter((term) => brief.toLowerCase().includes(term)).length,
      }))
      .sort((a, b) => b.n - a.n)
      .find((m) => m.n)?.t;
  const relevance = (role: Profile) => context ? Number(role.department.toLowerCase() === context.department.toLowerCase()) * 2 + Number(role.title.toLowerCase() === context.role.toLowerCase() || role.family.toLowerCase() === context.role.toLowerCase()) : 0;
  const matches = brief
    ? uniqueRoles(
        matchWorkflows(roles, [
          ...new Set([...words, ...(topic?.terms || [])]),
        ]).sort((a,b)=>b.rank-a.rank || relevance(b.role)-relevance(a.role)),
        preview ? 1 : 5,
      )
    : [];
  const editor = <>
      <ResearchSearch className="brief" button="Build plan" pendingLabel="Matching workflows">
        <label htmlFor="brief">What problem are you trying to solve?</label>
        <input
          id="brief"
          name="q"
          maxLength={300}
          defaultValue={brief}
          placeholder="For example, reduce mortgage approval delays"
          required
        />
        <label htmlFor="target">Target outcome (optional)</label>
        <input
          id="target"
          name="target"
          maxLength={160}
          defaultValue={params.target}
          placeholder="For example, cut decision time by one day"
        />
        {sample && <input type="hidden" name="sample" value="1" />}
      </ResearchSearch>
      <div className="topic-links">
        {topics.map((t) => (
          <Link
            prefetch={false}
            key={t.title}
            href={insightLink("planner", {
              q: t.title,
              sample: sample ? "1" : undefined,
            })}
          >
            {t.title}
          </Link>
        ))}
      </div>
    </>;
  return (<>
      {brief ? <details className="plan-brief"><summary>Edit brief · {brief}</summary>{editor}</details> : editor}
      <details className="planner-method"><summary>How matching works</summary><p>Your brief is matched against catalogue text. Each term earns five points for a workflow title match, four for a role title, two for a department and one for an atomic step title. Known topics add related terms. The planner returns the highest-ranked workflow from up to five role families. The target outcome sets the success measure.</p></details>
      {brief && (
        <section>
          <h2>
            {matches.length
              ? "Proposed workflow plan"
              : "No matching workflows"}
          </h2>
          {matches.length > 0 ? (
            <>
              <p>
                <b>Measure success</b> ·{" "}
                {params.target ||
                  topic?.kpi ||
                  "Agree a baseline for cycle time and exception rate before a pilot."}
              </p>
              <p>
                <b>Human checkpoint</b> ·{" "}
                {topic?.check ||
                  "Confirm release authority and review exceptions with the workflow owner."}
              </p>
              {preview && <p><Link href={signIn}>Sign in to see more matching workflows, step metrics and adoption modelling.</Link></p>}
              {matches.map((m,index) => {
                const candidates = m.steps.filter(step => eligible(step)).length;
                const protectedCount = m.steps.filter(protectedStep).length;
                const profile = <>
                  <small>
                    {m.role.department} · {m.role.title}
                  </small>
                  <h3>{m.flow}</h3>
                  {!preview && <>
                  <dl className="planner-metrics">
                    <div><dt>Atomic steps</dt><dd>{m.steps.length}</dd></div>
                    <div><dt>Assistance candidates</dt><dd>{candidates}</dd></div>
                    <div><dt>Protected steps</dt><dd>{protectedCount}</dd></div>
                  </dl>
                  <meter className="planner-meter" aria-label="Share of steps meeting the assistance threshold"
                    value={candidates} max={m.steps.length}/>
                  <p>
                    {m.steps.find((s) => eligible(s))?.title ||
                      "Review this workflow with its owner before selecting a pilot."}
                  </p>
                  <Link
                    prefetch={false}
                    href={insightLink("impact", {
                      role: m.role.id,
                      flow: m.flowId,
                      sample: sample ? "1" : undefined,
                    })}
                  >
                    Model this workflow →
                  </Link></>}
                </>;
                return index === 0 ? <article key={m.role.id} className="result lead-match"><h4>Closest workflow match</h4>{profile}</article> :
                  <details className="alternate-match" key={m.role.id}><summary>{m.flow}<strong>{m.role.title}</strong></summary>{profile}</details>;
              })}
            </>
          ) : (
            <p>Try a role, workflow or department name from the catalogue.</p>
          )}
        </section>
      )}
    </>
  );
}
export function Patterns({ roles, params, sample }: Props) {
  if (params.same && ["High-level task","Subtask","Atomic task"].includes(params.level || "")) {
    const normalise = (text: string) => text.trim().replace(/\s+/g," ").toLowerCase();
    const label = normalise(params.same);
    const matches = roles.filter(role => role.id !== params.exclude).flatMap(role => {
      const flows = new Map(role.steps.filter(step=>normalise(params.level === "High-level task" ? step.flow : params.level === "Subtask" ? step.sub : step.title) === label)
        .map(step=>[step.flowId,step.flow]));
      return flows.size ? [{role,flows:[...flows.values()]}] : [];
    });
    const page = Math.max(1,Math.min(Math.ceil(matches.length/12),parseInt(params.page || "1",10)||1));
    return <section><h2>Other roles doing this work</h2><p>{params.same}</p>
      <p>{matches.length ? matches.length+" matching role profiles by catalogue title" : "No other role profiles record this title."}</p>
      <ul>{matches.slice((page-1)*12,page*12).map(({role,flows})=><li key={role.id}><Link href={roleUrl(role,sample)}>{role.title}</Link> · {role.department}<br/><small>{flows.join(" · ")}</small></li>)}</ul>
      {page>1 && <Link href={insightLink("reuse",{...params,page:String(page-1)})}>Previous page</Link>}{" "}
      {page*12<matches.length && <Link href={insightLink("reuse",{...params,page:String(page+1)})}>Next page</Link>}
    </section>;
  }
  const selected = roles.find((r) => r.id === params.role);
  const base = { sample: sample ? "1" : undefined, role: selected?.id };
  const outcomes = params.mode === "outcomes",
    q = (params.q || "").trim().toLowerCase();
  const departments = [...new Set(roles.map((r) => r.department))].sort();
  const scope = roles.filter(
    (r) =>
      (!params.department || r.department === params.department) &&
      (!outcomes || params.match !== "1" || !selected || r.id === selected.id),
  );
  const order = params.order;
  const repeated = outcomes ? [] : sharedSteps(scope, q);
  if (order === "minimum" || order === "spread") {
    const ranked = repeated.map(group => {
      const scores = group.rows.flatMap(({step}) => step.score === null ? [] : [step.score]);
      const minimum = scores.length ? Math.min(...scores) : -1;
      return {group, rank: order === "minimum" ? minimum : scores.length > 1 ? Math.max(...scores)-minimum : -1};
    });
    repeated.splice(0,repeated.length,...ranked.sort((a,b)=>b.rank-a.rank).map(item=>item.group));
  }
  const page = Math.min(
    Math.max(1, parseInt(params.page || "1", 10) || 1),
    Math.max(1, Math.ceil(repeated.length / 12)),
  );
  return (
    <>
      <nav className="subnav" aria-label="Discovery views">
        <Link
          prefetch={false}
          aria-current={!outcomes ? "page" : undefined}
          href={insightLink("reuse", base)}
        >
          Repeated steps
        </Link>
        <Link
          prefetch={false}
          aria-current={outcomes ? "page" : undefined}
          href={insightLink("reuse", { ...base, mode: "outcomes" })}
        >
          Banking outcomes
        </Link>
      </nav>
      <ResearchSearch className="filters" button="Apply filters" pendingLabel="Searching the catalogue">
        {selected && <input type="hidden" name="role" value={selected.id} />}
        {outcomes && selected && (
          <label>
            Match role
            <BillboardSelect name="match" defaultValue={params.match || ""}>
              <option value="">All roles</option>
              <option value="1">{selected.title}</option>
            </BillboardSelect>
          </label>
        )}
        {sample && <input name="sample" type="hidden" value="1" />}
        {outcomes && <input type="hidden" name="mode" value="outcomes" />}
        <label>
          {outcomes ? "Search outcomes" : "Search repeated steps"}
          <input type="search" name="q" defaultValue={params.q} />
        </label>
        <label>
          Department
          <BillboardSelect name="department" defaultValue={params.department}>
            <option value="">All departments</option>
            {departments.map((d) => (
              <option key={d}>{d}</option>
            ))}
          </BillboardSelect>
        </label>
        {!outcomes && <label>Sort by<BillboardSelect name="order" defaultValue={order || ""}>
          <option value="">Most role families</option><option value="minimum">Highest minimum AI score</option><option value="spread">Widest AI score range</option>
        </BillboardSelect></label>}
      </ResearchSearch>
      {outcomes ? (
        <>
          <p>
            Suggested banking outcomes mapped to catalogue workflows by topic.
            Confirm ownership with the listed teams.
          </p>
          {topics
            .filter((t) =>
              (t.title + " " + t.kpi + " " + t.terms.join(" "))
                .toLowerCase()
                .includes(q),
            )
            .map((t) => {
              const matches = uniqueRoles(matchWorkflows(scope, t.terms), 5);
              return (
                <details key={t.title}>
                  <summary>{t.title}</summary>
                  <p>
                    <b>Measure</b> · {t.kpi}
                  </p>
                  <p>{t.check}</p>
                  {matches.length ? (
                    <ul>
                      {matches.map((m) => (
                        <li key={m.role.id}>
                          <Link prefetch={false} href={roleUrl(m.role, sample)}>
                            {m.role.title}
                          </Link>{" "}
                          · {m.flow}
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p>No matching roles in this scope.</p>
                  )}
                </details>
              );
            })}
          {!topics.some((t) =>
            (t.title + " " + t.kpi + " " + t.terms.join(" "))
              .toLowerCase()
              .includes(q),
          ) && <p>No matching outcomes.</p>}
        </>
      ) : (
        <>
          <p>
            {repeated.length} step descriptions shared by two or more role
            families.
          </p>
          {repeated.slice((page - 1) * 12, page * 12).map(({ rows, reach }, index) => {
            const title = rows[0].step.title;
            const active = params.step === title;
            const last = Math.ceil(rows.length / 8);
            const current = active ? Math.max(1, Math.min(last, parseInt(params.offset || "1",10) || 1)) : 1;
            const anchor = "pattern-" + index;
            const occurrenceHref = (n:number) => insightLink("reuse",{...params,step:title,offset:String(n)})+"#"+anchor;
            const scored = rows
              .map((x) => x.step.score)
              .filter((n): n is number => n !== null);
            return (
              <details key={title} id={anchor} open={active || undefined}>
                <summary>
                  {rows[0].step.title}
                  <strong>{reach} role families</strong>
                </summary>
                <p>
                  {rows.length} occurrences ·{" "}
                  {scored.length
                    ? Math.min(...scored) +
                      "–" +
                      Math.max(...scored) +
                      "% propensity"
                    : "Unscored"}{" "}
                  · Mean {pct(average(rows.map((x) => x.step)))}
                </p>
                {scored.length > 0 && <div className="pattern-scale" aria-hidden="true">
                  <span>0%</span><i><b style={{
                    left: Math.min(...scored)+"%",
                    width: (Math.max(...scored)-Math.min(...scored))+"%",
                  }}/></i><span>100%</span>
                </div>}
                <ul>
                  {rows.slice((current-1)*8,current*8).map(({ role, step }) => (
                    <li key={role.id + step.id}>
                      <Link
                        prefetch={false}
                        href={insightLink("scores", {
                          ...base,
                          role: role.id,
                          flow: step.flowId,
                        })}
                      >
                        {role.title}
                      </Link>{" "}
                      · {step.flow} · {pct(step.score)}
                    </li>
                  ))}
                </ul>
                {last > 1 && <nav className="index-pager" aria-label={"Occurrences of " + title}>
                  {current>1 && <Link prefetch={false} href={occurrenceHref(current-1)}>Previous occurrences</Link>}
                  <span>{(current-1)*8+1}–{Math.min(current*8,rows.length)} of {rows.length}</span>
                  {current<last && <Link prefetch={false} href={occurrenceHref(current+1)}>Next occurrences</Link>}
                </nav>}
              </details>
            );
          })}
          <nav className="subnav" aria-label="Result pages">
            {page > 1 && (
              <Link
                prefetch={false}
                href={insightLink("reuse", {
                  ...params,
                  page: String(page - 1),
                })}
              >
                Previous
              </Link>
            )}
            {page * 12 < repeated.length && (
              <Link
                prefetch={false}
                href={insightLink("reuse", {
                  ...params,
                  page: String(page + 1),
                })}
              >
                Next
              </Link>
            )}
          </nav>
        </>
      )}
    </>
  );
}


