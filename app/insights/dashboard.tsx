import { researchContext } from "../../lib/research-profile";
import { Suspense } from "react";
import { LeadingDepartments } from "./coverage";
import Link from "next/link";
import { CatalogueHighlights } from "./catalogue-highlights";
import { LoadingSignal } from "../loading-signal";
import { SavedList, ShortlistLink } from "../shortlist/controls";
import { toolsIndex } from "../../lib/intelligence/model";
import { IllustratedChoice } from "../tasks/catalogue-choices";
import { TopicDesk } from "./topic-desk";
import "./intelligence.css";

export async function Dashboard() {
  const context = await researchContext();
  return <main className="intel home-index">
    <header className="home-title"><h1>Research dashboard</h1>
      <nav aria-label="Catalogue shortcuts"><ShortlistLink/></nav>
    </header>
    {context && <section className="catalogue-entry"><h2>Research for {context.department}</h2><p>{context.role}</p><Link href={"/insights/planner?"+new URLSearchParams({q:context.department})}>Find workflows in your function →</Link></section>}
    <div className="catalogue-entry"><IllustratedChoice title="Explore roles and departments" href="/?explore=1" illustration="Banking operations" description="Choose an industry, find a department and open a role’s task map."/></div>
    <div className="dashboard-desk"><TopicDesk/>
      <section className="research-tools"><h2>Research tools</h2>
        <Link href="/vendors"><strong>Vendor research</strong><span>Search the agent catalogue and application map.</span></Link>
        {toolsIndex.map(([id, name, desc]) => <Link prefetch={false} key={id} href={"/insights/" + id}>
          <strong>{name}</strong><span>{desc}</span><i aria-hidden="true">↗</i>
        </Link>)}
      </section>
    </div>
    <Suspense fallback={<LoadingSignal label="Loading departments"/>}><LeadingDepartments/></Suspense>
    <Suspense fallback={<LoadingSignal label="Finding catalogue highlights"/>}><CatalogueHighlights/></Suspense>
    <SavedList preview/>
  </main>;
}
