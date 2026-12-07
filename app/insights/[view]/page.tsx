import { Suspense } from "react";
import { DataSkeleton } from "../../data-skeleton";
import { researchProfile, researchSession } from "../../../lib/research-profile";
import { auth } from "../../../lib/auth";
import { headers } from "next/headers";
import { canonicalRef } from "../../../lib/catalogue/bookmark";
import { redirect } from "next/navigation";
import { Cockpit } from "../cockpit";
import { summariseDepartments } from "../../../lib/intelligence/portfolio";
import { ToolDirectory } from "../tool-directory";
import Link from "next/link";
import { notFound } from "next/navigation";
import { catalogue } from "../../../lib/intelligence/catalogue";
import { average, eligible, protectedStep, roleUrl, toolsIndex } from "../../../lib/intelligence/model";
import { RolePicker } from "../role-picker";
import { Workload } from "../workload";
import { RoleOutlook } from "../role-outlook";
import { RoleTools } from "../role-tools";
import { Planner, Patterns, insightLink, type Params } from "../discovery";
import "../intelligence.css";
export const dynamic = "force-dynamic";
export default async function Research({
  params,
  searchParams,
}: {
  params: Promise<{ view: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { view } = await params,
    tool = toolsIndex.find((t) => t[0] === view);
  if (!tool) notFound();
  const query: Params = {};
  for (const [k, v] of Object.entries(await searchParams))
    if (typeof v === "string") query[k] = v;
  const legacyKeys = ["role","flow"].filter(k=>query[k] && query[k] !== canonicalRef(query[k]!));
  if (legacyKeys.length) {
    for (const key of legacyKeys) query[key] = canonicalRef(query[key]!);
    redirect(insightLink(view,query));
  }
  return <Suspense key={insightLink(view,query)} fallback={<main className="intel research-view"><div className="tool-layout">
    <ToolDirectory current={view} links={toolsIndex.map(([id,label])=>({id,label,href:insightLink(id,{role:query.role,sample:query.sample})}))}/>
    <div className="tool-sheet"><header className="tool-intro"><h1>{tool[1]}</h1><p>{tool[2]}</p></header>
      <DataSkeleton label="Loading research data" split/></div></div></main>}>
    <ResearchContent view={view} tool={tool} query={query}/>
  </Suspense>;
}

async function ResearchContent({view,tool,query}:{view:string;tool:(typeof toolsIndex)[number];query:Params}) {
  const restricted = ["impact", "pay", "workload"].includes(view);
  const verified = (restricted || view === "planner") && !!(await auth.api.getSession({headers: await headers()}))?.user.emailVerified;
  const signIn = "/account?" + new URLSearchParams({next: insightLink(view, query)});
  if (restricted && !verified) return <main className="intel"><h1>{tool[1]}</h1>
    <p>{tool[2]}</p><Link className="button" href={signIn}>Sign in to use this tool</Link>
    <p><Link href="/dashboard">Research dashboard</Link></p></main>;
  let data;
  try {
    data = await catalogue(query.sample === "1");
  } catch {
    return (
      <main className="intel">
        <h1>Catalogue unavailable</h1>
        <p>The live catalogue could not be loaded.</p>
        <Link href={insightLink(view, { sample: "1" })}>
          Explore the sample collection
        </Link>
      </main>
    );
  }
  const session = verified ? await researchSession() : null;
  const context = view === "planner" && session ? await researchProfile(session.user.id) : undefined;
  const { roles, sample } = data,
    roleView = ["scores", "impact", "pay", "workload"].includes(view);
  const chosen = query.role
    ? roles.find((r) => r.id === query.role)
    : (roles.find(
        (r) =>
          r.family === "AML Transaction Monitoring Analyst" &&
          r.steps.length > 5,
      ) ?? roles[0]);
  const scope = { role: chosen?.id, sample: sample ? "1" : undefined };
  const options = roleView
    ? roles.map((r) => ({
        id: r.id,
        title: r.title,
        family: r.family,
        department: r.department,
        grade: r.grade,
        count: r.steps.length,
        score: average(r.steps),
      }))
    : [];
  const selected = options.find((r) => r.id === chosen?.id);
  const choosing = view === "scores" && query.choose === "1" && !query.role;
  return (
    <main className="intel research-view">
      <div className="tool-layout">
        <ToolDirectory current={view} links={toolsIndex.map(([id, label]) => ({id, label, href: insightLink(id, scope)}))}/>
        <div className="tool-sheet">
      <header className="tool-intro">
        <h1>{choosing ? "Explore your role’s exposure to AI" : tool[1]}</h1>
        <p>{tool[2]}</p>
        {sample && <small>Sample collection</small>}
      </header>
      {view === "cockpit" && <Cockpit departments={summariseDepartments(roles)} sample={sample}/>}
      {roleView &&
        (chosen && selected ? (
          <>
            <RolePicker
              key={chosen.id}
              options={options}
              selected={selected}
              choosing={choosing}
              view={view}
              sample={sample}
            />
            {!choosing && <>
            {view === "scores" && <section className="role-exposure">
              <h2>How could AI change this role?</h2>
              <p>For {chosen.title}, <strong>{chosen.steps.filter(s => eligible(s)).length} of {chosen.steps.length} recorded steps</strong> meet the assistance criteria. {chosen.steps.filter(protectedStep).length} have a protected human responsibility.</p>
              <details><summary>How to read this assessment</summary><p>A candidate needs an estimated propensity of at least 65%, recorded human involvement and no protected responsibility. These counts measure task exposure. Predicting when a job will change would also require adoption and timing data. {chosen.steps.filter(s => s.score === null).length} steps lack a propensity estimate.</p></details>
            </section>}
            {view === "scores" && <RoleOutlook key={chosen.id + sample} storageKey={"billboard.outlook." + (sample ? "sample." : "live.") + chosen.id} candidates={chosen.steps.filter(s => eligible(s)).length} protectedCount={chosen.steps.filter(protectedStep).length} total={chosen.steps.length}/>}
            <Link className="return-role" href={roleUrl(chosen, sample)}>
              Open role map & outline ↗
            </Link>
            {view === "workload" ? <Workload role={chosen} sample={sample}/> : <RoleTools
              key={chosen.id + view + (query.flow || "")}
              role={chosen}
              view={view}
              initialFlow={
                chosen.steps.some((s) => s.flowId === query.flow)
                  ? query.flow
                  : undefined
              }
            />}</>}
          </>
        ) : (
          <p>
            Profile unavailable.{" "}
            <Link href={insightLink(view, { sample: scope.sample })}>
              Choose another role
            </Link>
          </p>
        ))}
      {view === "planner" && (
        <Planner roles={roles} params={query} sample={sample} preview={!verified} signIn={signIn} context={context} />
      )}
      {view === "reuse" && (
        <Patterns roles={roles} params={query} sample={sample} />
      )}
      <details className="method">
        <summary>Scoring and catalogue sources</summary>
        <p>
          {sample
            ? "The bundled sample role CSV"
            : "The imported AtomicAI master role and task catalogue"}{" "}
          supplies the role, workflow, SFIA, human involvement and automation
          fields. Scores average recorded values. Qualitative High, Medium and
          Low inputs use illustrative values of 85%, 55% and 25%. Unscored steps
          are excluded from averages.
        </p>
        <p>
          Strong candidates score at least 80%. Scenario eligibility defaults to
          65% and excludes missing human controls and explicit execution,
          customer interaction, delegated decision and policy ownership.
          Estimated minutes weight the time-based score. Pilot measurements can
          replace these assumptions in the timing editor.
        </p>
        <p>
          Repeated steps match normalised descriptions across distinct role
          families. Planner suggestions rank matches in the workflow, role
          title, department and step text. Banking outcome measures are
          suggested pilot KPIs.
        </p>
      </details></div></div>
    </main>
  );
}
