import { DataSkeleton } from "../data-skeleton";
import "../insights/intelligence.css";

export default function DashboardLoading() {
  return <main className="intel home-index"><header className="home-title"><h1>Research dashboard</h1></header>
    <div className="catalogue-entry"><div className="dashboard-loading-entry"><strong>Explore roles and departments</strong><p>Choose an industry, find a department and open a role’s task map.</p></div></div>
    <div className="dashboard-desk"><section className="topic-desk"><h2>Suggested explorations</h2><DataSkeleton label="Loading suggested topics"/></section>
      <section className="research-tools"><h2>Research tools</h2><DataSkeleton label="Loading research tools"/></section></div>
    <DataSkeleton label="Loading departments"/>
  </main>;
}
