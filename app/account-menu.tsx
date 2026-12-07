"use client";
import { useState } from "react";
import { authClient } from "../lib/auth-client";
import { Dialog, DialogContent } from "./ui/account-controls";

export type AccountSummary = {name:string; email:string; company:string|null; role:string|null; department:string|null; interests:string|null; createdAt:string; image:string|null};
export function AccountMenu({account}:{account:AccountSummary}) {
  const [busy,setBusy]=useState(false);
  const [failed,setFailed]=useState(false);
  const [broken,setBroken]=useState(false);
  async function signOut() {
    setBusy(true);setFailed(false);
    try {
      const result=await authClient.signOut();
      if(result.error) throw new Error();
      location.assign("/");
    } catch {setBusy(false);setFailed(true);}
  }
  function portrait(size:number) {
    return account.image && !broken
      ? <img src={account.image} alt="" width={size} height={size} referrerPolicy="no-referrer" onError={()=>setBroken(true)}/>
      : (account.name || account.email).trim().slice(0,1).toUpperCase();
  }
  return <Dialog.Root><Dialog.Trigger className="avatar-trigger" aria-label="Open your account">{portrait(36)}</Dialog.Trigger>
    <DialogContent>
    <header className="profile-identity">
      <span className="profile-portrait" aria-hidden="true">{portrait(72)}</span>
      <div><Dialog.Description>Your Billboard account</Dialog.Description>
      <Dialog.Title>{account.name || "Your profile"}</Dialog.Title><p>{[account.role,account.company].filter(Boolean).join(" · ")}</p></div>
    </header>
    <div className="profile-body"><dl className="profile-record">
      <div><dt>Email</dt><dd>{account.email}</dd></div>
      <div><dt>Company</dt><dd>{account.company || "Profile setup pending"}</dd></div>
      <div><dt>Role</dt><dd>{account.role || "Not provided"}</dd></div>
      <div><dt>Department</dt><dd>{account.department || "Not provided"}</dd></div>
      <div><dt>Member since</dt><dd>{new Date(account.createdAt).toLocaleDateString(undefined,{month:"long",year:"numeric"})}</dd></div>
    </dl><section className="profile-interests"><div><h3>Corporate interests</h3><a href="/profile/interests" aria-label="Edit corporate interests" title="Edit corporate interests">✎</a></div><p>{account.interests || "Not selected yet"}</p></section></div>
    <footer className="profile-actions"><button onClick={signOut} disabled={busy}>{busy?"Signing out…":"Sign out"}</button></footer>
    {failed && <p role="alert">Could not sign out. Try again.</p>}
  </DialogContent></Dialog.Root>;
}
