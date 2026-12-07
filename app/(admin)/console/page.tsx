import Link from "next/link";
import { db } from "../../../lib/db";
import { requireAdmin } from "../../../lib/admin-console";

export const dynamic = "force-dynamic";
export default async function Console({searchParams}:{searchParams:Promise<{page?:string}>}) {
  await requireAdmin();
  const page=Math.max(1,Math.min(100000,Number.parseInt((await searchParams).page || "1",10)||1));
  const [total,verified,recent,users]=await Promise.all([
    db.user.count(),db.user.count({where:{emailVerified:true}}),
    db.user.count({where:{createdAt:{gte:new Date(Date.now()-30*86400000)}}}),
    db.user.findMany({select:{id:true,email:true,name:true,createdAt:true},orderBy:[{createdAt:"desc"},{id:"asc"}],take:25,skip:(page-1)*25})
  ]);
  return <main className="content console-page"><h1>Admin console</h1>
    <dl className="console-stats">{[["Users",total],["Verified accounts",verified],["Joined in 30 days",recent]].map(([label,value])=><div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
    <h2>User directory</h2><ul className="console-list">{users.map(u=><li key={u.id}><Link href={"/console/users/"+u.id}>{u.name || u.email}</Link><span>{u.email}</span></li>)}</ul>
    {users.length===0 && <p>No users on this page.</p>}
    <nav aria-label="User directory pages">{page>1 && <Link href={"/console?page="+(page-1)}>Previous </Link>}{total>page*25 && <Link href={"/console?page="+(page+1)}>Next</Link>}</nav>
  </main>;
}
