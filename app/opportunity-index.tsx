import Link from "next/link";
import { topics } from "../lib/intelligence/model";

export function OpportunityIndex() {
  return <section className="landing-section opportunity-index" aria-labelledby="opportunity-title">
    <header>
      <h2 id="opportunity-title">Opportunities to investigate</h2>
      <p>Choose a business problem to see how you could measure progress and what a reviewer would need to check.</p>
    </header>
    <div>{topics.map(topic => <details key={topic.title}>
      <summary><strong>{topic.title}</strong><span className="index-indicator" aria-hidden="true"/></summary>
      <dl>
        <div><dt>Suggested measure</dt><dd>{topic.kpi}</dd></div>
        <div><dt>Human review</dt><dd>{topic.check}</dd></div>
      </dl>
      <Link href={"/insights/planner?" + new URLSearchParams({ q: topic.title })}>Find matching workflows →</Link>
    </details>)}</div>
  </section>;
}
