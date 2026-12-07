import Link from "next/link";

export default function NotFound() {
  return <main className="narrow"><h1>Page not found</h1>
    <p>This page is unavailable. You can continue exploring from the research dashboard.</p>
    <Link className="button" href="/dashboard">Open research dashboard</Link>
    <p><Link href="/">Return home</Link></p>
  </main>;
}
