import Link from "next/link";
import { Prisma } from "@prisma/client";
import "../insights/intelligence.css";
import { db } from "../../lib/db";

type RecordRow = {sourceRow:number;vendor:string;category:string;name:string|null;description:string|null;basis:string|null};
export default async function Vendors({searchParams}: {searchParams:Promise<Record<string,string|string[]|undefined>>}) {
  const params=await searchParams;
  const applications=params.view==="applications";
  const q=typeof params.q==="string" ? params.q.trim().slice(0,100) : "";
  const requested=typeof params.page==="string" ? Number(params.page) : 1;
  const page=Number.isSafeInteger(requested) ? Math.min(1000,Math.max(1,requested)) : 1;
  const from=applications ? Prisma.sql`"VendorApplication"` : Prisma.sql`"VendorAgent"`;
  const category=applications ? Prisma.sql`"domain"` : Prisma.sql`"function"`;
  const name=applications ? Prisma.sql`"product"` : Prisma.sql`"name"`;
  const description=applications ? Prisma.sql`"agents"` : Prisma.sql`"description"`;
  const rows=await db.$queryRaw<RecordRow[]>`
    SELECT "sourceRow","vendor",${category} AS category,${name} AS name,${description} AS description,"basis"
    FROM ${from}
    WHERE strpos(lower(concat_ws(' ', "vendor", ${category}, ${name}, ${description})), lower(${q})) > 0 OR ${q} = ''
    ORDER BY "sourceRow" LIMIT 21 OFFSET ${(page-1)*20}`;
  const href=(p:number)=>"/vendors?"+new URLSearchParams({view:applications?"applications":"agents",q,page:String(p)});
  return <main className="intel research-view"><h1>Vendor research</h1>
    <nav className="subnav" aria-label="Vendor datasets">
      <Link href="/vendors" aria-current={!applications?"page":undefined}>Agent catalogue</Link>
      <Link href="/vendors?view=applications" aria-current={applications?"page":undefined}>Application map</Link>
    </nav>
    <form className="filters"><input type="hidden" name="view" value={applications?"applications":"agents"}/>
      <label>Search vendor, product or function<input name="q" type="search" defaultValue={q} maxLength={100}/></label><button>Search</button>
    </form>
    {rows.length ? <div className="table-scroll"><table><thead><tr><th>Vendor</th><th>{applications?"Domain":"Function"}</th><th>{applications?"Product":"Agent"}</th><th>Capability</th><th>Evidence basis</th></tr></thead>
      <tbody>{rows.slice(0,20).map(row=><tr key={row.sourceRow}><td>{row.vendor}</td><td>{row.category}</td><td>{row.name || "Unspecified"}</td><td>{row.description}</td><td>{row.basis}</td></tr>)}</tbody></table></div> : <p>No matching records.</p>}
    <nav className="subnav" aria-label="Vendor result pages">{page>1 && <Link href={href(page-1)}>Previous</Link>}{rows.length>20 && <Link href={href(page+1)}>Next</Link>}</nav>
  </main>;
}
