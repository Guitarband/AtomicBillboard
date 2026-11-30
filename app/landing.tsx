import Link from "next/link";
import { LeadingDepartments } from "./insights/coverage";
import { Suspense } from "react";
import { LoadingSignal } from "./loading-signal";
import "./insights/intelligence.css";

export function Landing() {
  return <main className="landing">
    <section className="landing-brief">
      <div><h1>Find where AI can help your business</h1>
      <p>Trace an operational problem to the roles, tasks and human controls behind it.</p>
      <Link className="button" href="/dashboard">Open the research dashboard</Link></div>
      <form action="/insights/planner">
        <label htmlFor="business-problem">What would you like to improve?</label>
        <input id="business-problem" name="q" maxLength={300} required placeholder="Reduce delays in credit approvals"/>
        <button type="submit">Find relevant workflows</button>
      </form>
    </section>
    <section className="landing-index"><h2>Explore by business function</h2>
      <Suspense fallback={<LoadingSignal label="Loading departments"/>}><LeadingDepartments/></Suspense>
      <Link href="/?explore=1">Browse all industries and roles →</Link>
    </section>
  </main>;
}
