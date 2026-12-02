"use client";

import { AccountMenu, type AccountSummary } from "./account-menu";
import Link from "next/link";
import { Suspense } from "react";
import { usePathname, useSearchParams } from "next/navigation";

const sections = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "/?explore=1", label: "Roles & departments" },

  { href: "/workspace", label: "Workspace" },
];

export function SiteHeader({account}:{account:AccountSummary|null}) {
  const pathname = usePathname();

  return <header className="site-header"><div className="site-header-inner">
    <Link className="site-brand" href="/" aria-label="Atomic Billboard home">
      <span aria-hidden="true" className="site-mark" />
      Billboard
    </Link>
    <nav className="site-nav" aria-label="Main navigation">
      <Suspense fallback={<SectionLinks pathname={pathname}/> }><CurrentSectionLinks/></Suspense>
    </nav>
    {account ? <AccountMenu account={account}/> : <Link className="site-account" href="/account" aria-current={pathname === "/account" ? "page" : undefined}>Sign in</Link>}
  </div></header>;
}

function CurrentSectionLinks() {
  const pathname = usePathname();
  const params = useSearchParams();
  const explorer = pathname === "/compare" || pathname === "/tasks" ||
    (pathname === "/" && ["sector", "domain", "role", "sample", "explore"].some(key => params.has(key)));
  return <SectionLinks pathname={pathname} explorer={explorer}/>;
}

function SectionLinks({ pathname, explorer = false }: { pathname: string; explorer?: boolean }) {
  return sections.map(({ href, label }) => {
    const current = explorer ? (href === "/?explore=1" ? "location" : undefined)
      : pathname.startsWith("/insights/") && href === "/dashboard" ? "location"
      : pathname === href ? "page" : pathname.startsWith(href + "/") ? "location" : undefined;
    return <Link key={href} href={href} aria-current={current}>{label}</Link>;
  });
}
