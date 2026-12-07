"use client";

import { useState, type FormEvent } from "react";
import { authClient } from "../../lib/auth-client";

export default function Account() {
  const {data:session,isPending} = authClient.useSession();
  const [name,setName] = useState("");
  const [email,setEmail] = useState("");
  const [sent,setSent] = useState(false);
  const [busy,setBusy] = useState(false);
  const [message,setMessage] = useState("");
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const otp = String(new FormData(event.currentTarget).get("otp") || "").trim().toUpperCase();
    const address = email.trim().toLowerCase();
    setBusy(true);
    setMessage("");
    try {
      if (!sent) {
        const result = await authClient.emailOtp.sendVerificationOtp({email:address,type:"sign-in"}, {headers:{"x-billboard-name":encodeURIComponent(name.trim())}});
        if (result.error) {setMessage(result.error.status===400 ? "Use an eligible organisation email address." : "Could not send a code. Try again shortly.");return;}
        setEmail(address);
        setSent(true);
      } else {
        const result = await authClient.signIn.emailOtp({email:address,otp,name:name.trim()});
        if (result.error) {setMessage("This code could not be verified. Check it or request a new one.");return;}
        const next = new URLSearchParams(location.search).get("next") || "/dashboard";
        location.assign("/onboarding?"+new URLSearchParams({next}));
      }
    } catch {setMessage("Something went wrong. Try again shortly.");}
    finally {setBusy(false);}
  }
  return <main className="auth-page">
    <aside><h2>Billboard</h2><p>Research how work is done, find the roles and tasks behind a business problem, and understand where AI assistance may change the workflow.</p><p>Sign in to continue a saved exploration, compare role exposure, and keep your research interests in one place.</p></aside>
    <section><h1>{session ? "Your account" : "Sign in"}</h1>
      {isPending ? <p role="status">Checking your session…</p> : session ? <>
        <p>{session.user.email}</p>
        <a href="/onboarding?edit=1">Edit research profile</a>
        <p><button onClick={async()=>{await authClient.signOut();location.assign("/")}}>Sign out</button></p>
      </> : <form key={sent ? "verify-code" : "request-code"} onSubmit={submit}>
        {sent ? <><p>We sent an eight-character code to <strong>{email}</strong>.</p>
          <label>Verification code<input name="otp" autoComplete="one-time-code" autoCapitalize="characters" spellCheck={false} pattern="[A-Za-z0-9]{8}" maxLength={8} autoFocus required/></label></>
        : <><p>Enter your name and email to receive a one-time code.</p>
          <label>Your name<input name="name" autoComplete="name" value={name} maxLength={100} required pattern=".*\S.*" onChange={event=>setName(event.target.value)}/></label>
          <label>Email address<input name="email" type="email" autoComplete="email" value={email} onChange={event=>setEmail(event.target.value)} required/></label></>}
        <button disabled={busy}>{busy ? "Please wait…" : sent ? "Verify and continue" : "Email me a code"}</button>
        {sent && <button type="button" className="link" disabled={busy} onClick={()=>{setSent(false);setMessage("")}}>Change email or request a new code</button>}
      </form>}
      {message && <p role="alert">{message}</p>}
    </section>
  </main>;
}
