import "./tasks/tasks.css";
export default function Loading() {
  return <main className="catalogue-page" aria-busy="true"><div className="explorer-mast"><span className="explorer-name">Role explorer</span></div>
    <div className="decision-intro"><div className="decision-progress"><span className="progress-ticks" aria-hidden="true"><i className="filled"/><i/><i/></span><span>Step 1 of 3</span></div>
      <h1>Explore an industry</h1><p>Find out what different roles do day to day.</p></div>
    <section className="choices-section" aria-label="Loading industries"><div className="choices-toolbar"><span className="choice-count" role="status">Loading information…</span></div>
      <ul className="industry-choices industry-skeleton">{Array.from({length:6},(_,i)=><li key={i} aria-hidden="true"><div><span className="skeleton-art"/><span className="industry-caption"><i/><i/></span></div></li>)}</ul>
    </section></main>;
}
