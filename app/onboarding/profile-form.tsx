"use client";
import { useEffect, useState, type FormEvent } from "react";
import type { ResearchProfile } from "../../lib/research-profile";

export function ProfileForm({profile,next}: {profile?:ResearchProfile;next:string}) {
  const [message,setMessage]=useState("");
  const [busy,setBusy]=useState(false);
  const [ready,setReady]=useState(false);
  useEffect(()=>setReady(true),[]);
  async function save(event:FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const fields=Object.fromEntries(new FormData(event.currentTarget));
    setBusy(true);
    setMessage("");
    try {
      const response=await fetch("/api/research-profile",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(fields)});
      if (!response.ok) {setMessage("Could not save your profile. Check the fields and try again.");return;}
      location.assign(next);
    } catch {setMessage("Could not save your profile. Try again shortly.");}
    finally {setBusy(false);}
  }
  return <form method="post" onSubmit={save}>
    <label>Name<input name="name" defaultValue={profile?.name} autoComplete="name" maxLength={100} required/></label>
    <label>Job title<input name="role" defaultValue={profile?.role} autoComplete="organization-title" maxLength={100} required/></label>
    <label>Business function or department<input name="department" defaultValue={profile?.department} placeholder="For example, lending operations" maxLength={100} required/></label>
    <button disabled={busy || !ready}>{busy?"Saving…":"Save and continue"}</button>
    {message && <p role="alert">{message}</p>}
  </form>;
}
