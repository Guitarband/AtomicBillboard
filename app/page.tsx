import { Suspense } from "react";
import { DataSkeleton } from "./data-skeleton";
import { bookmark, canonicalRef } from "../lib/catalogue/bookmark";
import { redirect } from "next/navigation";
import type { Metadata } from "next";
import Link from "next/link";
import { Landing } from "./landing";
import { browseCatalogue, catalogueHref, type Trail } from "../lib/catalogue/browse";
import { roleTaskTree } from "./tasks/data";
import { CatalogueChoices, StepFrame } from "./tasks/catalogue-choices";
import { TaskExplorer } from "./tasks/task-explorer";
import { SaveButton } from "./shortlist/controls";
import "./tasks/research.css";
import "./tasks/tasks.css";
import "./tasks/role-index.css";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Research dashboard & role explorer | Atomic Billboard",
  description: "Explore the responsibilities, evidence and decisions behind a business role.",
};

type Params = Record<string, string | string[] | undefined>;

function SelectionTrail({ trail, sample }: { trail: Trail; sample: boolean }) {
  if (!trail.sector) return null;
  const crumbs = [
    { label: "All industries", href: catalogueHref({}, sample) },
    { label: trail.sector, href: catalogueHref({ sector: trail.sector }, sample) },
  ];
  if (trail.domain) crumbs.push({ label: trail.domain, href: catalogueHref({ sector: trail.sector, domain: trail.domain }, sample) });
  return <nav className="selection-trail" aria-label="Your selections"><ol>
    {crumbs.map((item, index) => <li key={item.href}>
      {index === crumbs.length - 1 && !trail.role ? <span aria-current="page">{item.label}</span> :
        <Link href={item.href} prefetch={false}>{item.label}</Link>}
    </li>)}
  </ol></nav>;
}

export default async function Home({ searchParams }: { searchParams: Promise<Params> }) {
  const params = await searchParams;
  if (!params.sector && !params.domain && !params.role && !params.sample && !params.explore) return <Landing />;
  const { sector, domain, role: roleId } = params;
  const sampleRequested = params.sample === "1";
  if (Array.isArray(sector) || Array.isArray(domain) || Array.isArray(roleId) || (domain && !sector) || (roleId && !domain)) {
    return <SelectionMessage sample={sampleRequested} />;
  }
  const trail = { sector, domain, role: roleId };
  const node = typeof params.node === "string" ? params.node : undefined;
  if (roleId && (canonicalRef(roleId) !== roleId || (node && canonicalRef(node) !== node))) {
    redirect(catalogueHref(trail, sampleRequested) + (node ? "&node="+canonicalRef(node) : ""));
  }
  return <Suspense key={catalogueHref(trail,sampleRequested)} fallback={<main className="catalogue-page">
    <div className="explorer-mast">{sector ? <SelectionTrail trail={trail} sample={sampleRequested}/> : <span className="explorer-name">Role explorer</span>}</div>
    <div className="decision-intro"><div className="decision-progress"><span className="progress-ticks" aria-hidden="true">{[1,2,3].map(n=><i key={n} className={n <= (domain?3:sector?2:1)?"filled":""}/>)}</span><span>Step {domain?3:sector?2:1} of 3</span></div>
      <h1 id="decision-title">{roleId ? "Role task map" : domain ? "Find a role" : sector ? "Choose a department" : "Explore an industry"}</h1>
      {!sector && <p>Find out what different roles do day to day.</p>}{domain && <p>Select a role to open its work map.</p>}</div>
    {!sector ? <section className="choices-section" aria-label="Loading industries"><div className="choices-toolbar"><span className="choice-count" role="status">Loading information…</span></div><ul className="industry-choices industry-skeleton">{Array.from({length:6},(_,i)=><li key={i} aria-hidden="true"><div><span className="skeleton-art"/><span className="industry-caption"><i/><i/></span></div></li>)}</ul></section> : <DataSkeleton label="Loading catalogue records" split={!!roleId}/>}
  </main>}><CatalogueContent trail={trail} sampleRequested={sampleRequested} node={node}/></Suspense>;
}

async function CatalogueContent({trail,sampleRequested,node}:{trail:Trail;sampleRequested:boolean;node?:string}) {
  const {sector,domain,role:roleId}=trail;
  const { view, sample, offline } = await browseCatalogue(trail, sampleRequested);
  if (view.kind === "missing") return <SelectionMessage sample={sample} />;
  if (view.kind === "unavailable") return <main className="catalogue-page catalogue-message">
    <h1>Role library unavailable</h1><p>Try again shortly or explore the sample collection.</p>
    <Link href={catalogueHref({}, true)}>Explore sample roles</Link>
  </main>;

  const role = view.kind === "map" ? view.role : undefined;
  const step = domain ? 3 : sector ? 2 : 1;
  const prompt = domain ? "Find a role" : sector ? "Choose a department" : "Explore an industry";
  const signature = catalogueHref(trail, sample);
  return <main className={`catalogue-page${role ? " role-page" : ""}`}>
    <div className="explorer-mast">
      {sector ? <SelectionTrail trail={trail} sample={sample} /> : <span className="explorer-name">Role explorer</span>}
      {sample && <span className="sample-source">{offline ? "Live data unavailable · Sample collection" : "Sample collection"}</span>}
    </div>
    <StepFrame signature={signature}>
      {view.kind === "choices" && <>
        <div className="decision-intro">
          <div className="decision-progress">
            <span className="progress-ticks" aria-hidden="true">{[1, 2, 3].map(n => <i key={n} className={n <= step ? "filled" : ""} />)}</span>
            <span>Step {step} of 3</span>
          </div>
          <h1 id="decision-title" tabIndex={-1}>{prompt}</h1>
          {(!sector || domain) && <p>{domain ? "Select a role to open its work map." : "Find out what different roles do day to day."}</p>}
        </div>
        <CatalogueChoices key={signature} step={step} sector={sector} options={view.choices.map(choice => {
          const next = !sector ? { sector: choice.value } : !domain ? { sector, domain: choice.value } : { sector, domain, role: choice.value };
          return { ...choice, href: catalogueHref(next, sample) };
        })} />
      </>}
      {role && <>
        <div className="role-heading">
          <div><h1 id="decision-title" tabIndex={-1}>{role.levelledTitle}</h1>

          </div>
          <details className="profile-context"><summary>Profile details</summary>{role.gradeDescription && <p>{role.gradeDescription}</p>}<dl className="role-facts">
            {role.roleFamily && <div><dt>Role family</dt><dd>{role.roleFamily}</dd></div>}
            {role.jobGrade && <div><dt>Grade</dt><dd>{role.jobGrade}</dd></div>}
          </dl></details>
        </div>
        <nav className="role-tools" aria-label="Role research tools">{[["workload","Compare workload"],["scores","AI exposure & outlook"],["impact","Model adoption"],["pay","Compare salaries"]].map(([id,label])=>
          <Link key={id} href={"/insights/"+id+"?"+new URLSearchParams({role:roleId!,...(sample?{sample:"1"}:{})})}>{label} ↗</Link>)}<SaveButton href={signature} kind="role"/></nav>
        <TaskExplorer key={signature} initialNode={node} roleHref={signature} tasks={roleTaskTree(role, bookmark)} />
      </>}
    </StepFrame>
  </main>;
}

function SelectionMessage({ sample }: { sample: boolean }) {
  return <main className="catalogue-page catalogue-message"><h1>Selection unavailable</h1>
    <p>This path does not match a role in the library.</p><Link href={catalogueHref({}, sample)}>Browse industries</Link>
  </main>;
}
