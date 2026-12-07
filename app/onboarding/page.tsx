import { redirect } from "next/navigation";
import { ProfileForm } from "./profile-form";
import { researchProfile, researchSession } from "../../lib/research-profile";

function returnPath(value: unknown) {
  if (typeof value !== "string" || !value.startsWith("/")) return "/dashboard";
  try {
    const url = new URL(value,"https://billboard.invalid");
    return url.origin === "https://billboard.invalid" && (url.pathname === "/dashboard" || url.pathname === "/" || url.pathname.startsWith("/insights/"))
      ? url.pathname+url.search : "/dashboard";
  } catch {return "/dashboard";}
}

export default async function Onboarding({searchParams}: {searchParams:Promise<{next?:string;edit?:string}>}) {
  const query = await searchParams;
  const next = returnPath(query.next);
  const session = await researchSession();
  if (!session?.user.emailVerified) redirect("/account");
  const profile = await researchProfile(session.user.id);
  if (profile?.company && profile.responsibilities && query.edit !== "1") redirect(next);

  return <div className="auth-page" role="main"><aside><h2>Research profile</h2><p>Billboard uses your role and function to prioritise relevant catalogue results.</p></aside>
    <section><h1>{profile ? "Edit your profile" : "Tell us about your work"}</h1>
      <ProfileForm name={session.user.name} profile={profile} email={session.user.email} next={next}/>
    </section></div>;
}
