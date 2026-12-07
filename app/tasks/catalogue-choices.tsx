"use client";
import { BillboardSelect } from "../ui/billboard-select";

import Link, { useLinkStatus } from "next/link";
import { useEffect, useRef, useState, type ReactNode } from "react";
import type { Choice } from "../../lib/catalogue/browse";
import { IndustryArt } from "./industry-art";

// App Router can remount the page on query changes. Carry focus across those
// transitions while leaving the initial document's ordinary tab order intact.
let previousStep: string | undefined;
export function StepFrame({ signature, children }: { signature: string; children: ReactNode }) {
  const frame = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const title = frame.current?.querySelector<HTMLElement>("h1");
    if (title && previousStep && signature !== previousStep) {
      title.focus({ preventScroll: true });
      if (title.getBoundingClientRect().top < 0) title.scrollIntoView({ block: "start" });
    }
    previousStep = signature;
  }, [signature]);
  return <div ref={frame} key={signature} className="decision-frame">{children}</div>;
}

function ChoiceArrow() {
  const { pending } = useLinkStatus();
  return <span className={`choice-arrow${pending ? " opening" : ""}`} aria-hidden="true">{pending ? "…" : "→"}</span>;
}

type Option = Choice & { href: string };

export function IllustratedChoice({ title, href, illustration = title, description }: { title: string; href: string; illustration?: string; description?: string }) {
  const [hover, setHover] = useState(false);
  const [focus, setFocus] = useState(false);
  return <Link href={href} prefetch={false} onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)}
    onFocus={() => setFocus(true)} onBlur={() => setFocus(false)}>
    <IndustryArt name={illustration} active={hover || focus} />
    <span className="industry-caption"><span><strong>{title}</strong>{description && <small>{description}</small>}</span><ChoiceArrow /></span>
  </Link>;
}

function groupChoices(items: Option[], keyFor: (item: Option) => string) {
  const groups = new Map<string, Option[]>();
  for (const item of items) {
    const key = keyFor(item);
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key)!.push(item);
  }
  return [...groups].sort(([a], [b]) => a.localeCompare(b));
}

function RoleFinder({ options }: {options: Option[]}) {
  const [query, setQuery] = useState("");
  const [grade, setGrade] = useState("");
  const [page, setPage] = useState(0);
  const grades = [...new Set(options.map(item=>item.grade).filter((v): v is string=>!!v))].sort((a,b)=>a.localeCompare(b, "en", {numeric:true}));
  const families = groupChoices(options,item=>item.family || item.title);
  const matches = families.map(([family, profiles])=>({
    family, profiles, visible: profiles.filter(r=>(!grade || r.grade===grade) && [family,r.title,r.grade].some(v=>v?.toLowerCase().includes(query.trim().toLowerCase()))),
  })).filter(group=>group.visible.length);
  const pages = Math.ceil(matches.length/6);
  return <section className="role-finder" aria-labelledby="decision-title">
    <div className="family-filters"><label>Search role families<input type="search" value={query} placeholder="Family or role title" onChange={e=>{setQuery(e.target.value);setPage(0)}}/></label>
      <label>Job grade<BillboardSelect value={grade} onValueChange={next =>{setGrade(next);setPage(0)}}><option value="">All grades</option>{grades.map(g=><option key={g}>{g}</option>)}</BillboardSelect></label></div>
    <p role="status">{matches.length} role {matches.length===1?"family":"families"} · {matches.reduce((n,g)=>n+g.visible.length,0)} matching profiles</p>
    <div className="family-shelf">{matches.slice(page*6,page*6+6).map(({family,profiles,visible})=><details key={family} name="role-families" className="family-entry">
      <summary>{family}<small>{visible.length} {visible.length===1?"profile":"profiles"}</small></summary>
      <div className="family-profiles">{profiles.length>1 && <Link href={"/compare"+profiles[0].href.slice(1).replace(/&role=[^&]*/,"")+"&family="+encodeURIComponent(family)}>Compare grades</Link>}
      <ul>{visible.map(r=><li key={r.value}><Link href={r.href} prefetch={false}><strong>{r.title}</strong><small>{r.grade ? "Grade "+r.grade : "Grade unrecorded"}</small></Link>{r.description && <p>{r.description}</p>}</li>)}</ul></div></details>)}</div>
    {!matches.length && <button className="link" onClick={()=>{setQuery("");setGrade("");setPage(0)}}>Clear filters</button>}
    {pages>1 && <nav className="family-pager" aria-label="Role family pages"><button disabled={!page} onClick={()=>setPage(page-1)}>Previous</button><span>Page {page+1} of {pages}</span><button disabled={page+1>=pages} onClick={()=>setPage(page+1)}>Next</button></nav>}
  </section>;
}

export function CatalogueChoices({ options, step, sector }: { options: Option[]; step: number; sector?: string }) {
  const [filter, setFilter] = useState("");
  if (step===3) return <RoleFinder options={options}/>;
  if (step===1) return <section className="choices-section" aria-labelledby="decision-title">
    <div className="choices-toolbar"><span className="choice-count">{options.length} industries</span></div>
    <ul id="catalogue-choices" className="industry-choices">{options.map(option=>
      <li key={option.value}><IllustratedChoice title={option.title} href={option.href} description={option.detail}/></li>)}</ul></section>;
  const visible = options.filter(item=>item.title.toLowerCase().includes(filter.trim().toLowerCase()));
  return <section className="choices-section" aria-labelledby="decision-title"><div className="department-spread"><aside><IndustryArt name={sector || ""} active={false}/><strong>{sector}</strong></aside>
    <div className="catalogue-directory"><div className="choices-toolbar"><span className="choice-count" role="status">{visible.length} departments</span>
    {options.length>1 && <label className="role-filter"><input aria-label="Find a department" type="search" placeholder="Find a department" value={filter} onChange={e=>setFilter(e.target.value)}/></label>}</div>
    {groupChoices(visible,item=>item.title.slice(0,1).toUpperCase()).map(([letter,items])=><div className="department-letter" key={letter}><span aria-hidden="true">{letter}</span>
      <ul>{items.map(r=><li key={r.value}><Link href={r.href} prefetch={false}><strong>{r.title}</strong><small>{r.detail}</small></Link></li>)}</ul></div>)}
    {!visible.length && <p>No matching departments. <button className="link" onClick={()=>setFilter("")}>Clear search</button></p>}</div></div></section>;
}
