import { redirect } from "next/navigation";
import { ProfileForm } from "../../onboarding/profile-form";
import { researchProfile, researchSession } from "../../../lib/research-profile";

export default async function Interests() {
  const session = await researchSession();
  if (!session?.user.emailVerified) redirect("/account");
  const profile = await researchProfile(session.user.id);
  if (!profile) redirect("/onboarding");
  return <div className="auth-page" role="main"><section><h1>Edit corporate interests</h1>
    <ProfileForm name={session.user.name} profile={profile} email={session.user.email} next="/dashboard"/>
  </section><aside><h2>Your research profile</h2><p>Keep your role, responsibilities and interests current to improve the workflows suggested for your work.</p></aside></div>;
}
