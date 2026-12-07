import { AccountMenu } from "./account-menu";
import { Suspense } from "react";
import { cookies } from "next/headers";
import { ResearchActivity } from "./research-activity";
import type { Metadata } from "next";
import Link from "next/link";
import { Attribution } from "./attribution";
import { researchSession, researchProfile } from "../lib/research-profile";
import { SiteHeader } from "./site-header";
import "./style.css";
import "./billboard.css";

export const metadata: Metadata = {
  title: "Atomic Billboard",
  applicationName: "Atomic Billboard",
  description: "Explore how roles break down into tasks and how organisations put technology to work.",
  icons: { icon: "/atomic-mark.svg" },
};

async function HeaderAccount() {
  const session = await researchSession();
  const profile = session ? await researchProfile(session.user.id) : undefined;
  const account = session ? {name:profile?.name || session.user.name, email:session.user.email, image:session.user.image || null, company:profile?.company || null, role:profile?.role || null, department:profile?.department || null, interests:profile?.goal || null, createdAt:session.user.createdAt.toISOString()} : null;
  return account ? <AccountMenu account={account}/> : <Link className="site-account" href="/account">Sign in</Link>;
}

async function Activity() {
  return <ResearchActivity enabled={(await cookies()).get("tracking_opt_out")?.value !== "1"}/>;
}

export default function Layout({children}:{children:React.ReactNode}) {
  return <html lang="en"><body>
    <Attribution />
    <Suspense fallback={null}><Activity/></Suspense>
    <a className="skip-content" href="#page-content">Skip to content</a>
    <SiteHeader account={<Suspense fallback={<span className="avatar-placeholder" aria-hidden="true"/>}><HeaderAccount/></Suspense>}/>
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
