import { Suspense } from "react";
import { cookies } from "next/headers";
import { ResearchActivity } from "./research-activity";
import type { Metadata } from "next";
import Link from "next/link";
import { Attribution } from "./attribution";
import { SiteHeader } from "./site-header";
import "./style.css";
import "./billboard.css";

export const metadata: Metadata = {
  title: "Atomic Billboard",
  applicationName: "Atomic Billboard",
  description: "Explore how roles break down into tasks and how organisations put technology to work.",
  icons: { icon: "/atomic-mark.svg" },
};

export default async function Layout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body>
    <Attribution />
    <Suspense fallback={null}><ResearchActivity enabled={(await cookies()).get("tracking_opt_out")?.value !== "1"}/></Suspense>
    <a className="skip-content" href="#page-content">Skip to content</a>
    <SiteHeader />
    <div className="site-content" id="page-content" tabIndex={-1}>{children}</div>
    <footer className="site-footer"><div className="site-footer-inner">
      <Link className="footer-brand" href="/" aria-label="Atomic Billboard home"><span className="site-mark" aria-hidden="true"/>Billboard</Link>
      <nav className="footer-links" aria-label="Footer navigation">
        <a href="https://planckpointresearch.com/">PlanckPoint Research</a>
        <Link href="/privacy">Privacy and tracking</Link>
      </nav>
    </div></footer>
  </body></html>;
}
