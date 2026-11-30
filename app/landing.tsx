import { topics } from "../lib/intelligence/model";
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
    <section className="landing-section landing-examples" aria-labelledby="examples-title">
      <h2 id="examples-title">Explore a business problem</h2>
      <ul>{topics.slice(0,3).map(topic => <li key={topic.title}>
        <Link href={"/insights/planner?"+new URLSearchParams({q:topic.title})}>{topic.title} <span aria-hidden="true">↗</span></Link>
        <dl><dt>Measure of success</dt><dd>{topic.kpi}</dd></dl>
      </li>)}</ul>
    </section>
    <section className="landing-section landing-workflow" aria-labelledby="workflow-title">
      <div><h2 id="workflow-title">From a business problem to a pilot</h2>
        <p>Billboard breaks workflows into the atomic steps people perform. Use the catalogue to see what work could be assisted, what needs human oversight, and what you would measure in a pilot.</p>
      </div>
      <ol>
        <li><strong>Describe the problem</strong><p>Enter an operational goal to find related workflows and roles.</p></li>
        <li><strong>Inspect the steps</strong><p>Open a role map and review the recorded outcomes, evidence and quality checks.</p></li>
        <li><strong>Model the change</strong><p>Sign in to compare adoption scenarios using case volumes, handling times and costs.</p></li>
      </ol>
    </section>
    <section className="landing-index landing-section"><h2>Explore by business function</h2>
      <Suspense fallback={<LoadingSignal label="Loading departments"/>}><LeadingDepartments/></Suspense>
      <Link href="/?explore=1">Browse all industries and roles →</Link>
    </section>
    <section className="landing-section landing-tools" aria-labelledby="tools-title">
      <h2 id="tools-title">Research tools for different decisions</h2>
      <ul>
        <li><Link href="/insights/cockpit">Executive cockpit</Link><p>Compare departments by indicative AI propensity and the share of work that requires human oversight.</p></li>
        <li><Link href="/insights/reuse">Patterns &amp; outcomes</Link><p>Find steps shared across roles and compare how automation estimates vary.</p></li>
        <li><Link href="/vendors">Vendor research</Link><p>Search the agent catalogue and application map, including the evidence basis for each entry.</p></li>
      </ul>
    </section>
    <section className="landing-section landing-method" aria-labelledby="method-title">
      <h2 id="method-title">What the data can tell you</h2>
      <details><summary>How does Billboard find workflows?</summary><p>Problem Planner matches terms in your brief against catalogue roles, departments, workflows and step titles. Suggested topics expand the search with related terms.</p></details>
      <details><summary>How should I read an AI propensity score?</summary><p>It’s an indicative estimate of where AI may assist. Check the recorded controls and validate any projected gains with a pilot.</p></details>
      <details><summary>What can I do before signing in?</summary><p>Browse roles and vendors, compare departments and preview one matched workflow. Sign in with an approved work email for full planner results and adoption modelling.</p></details>
    </section>
  </main>;
}
