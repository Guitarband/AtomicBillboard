"use client";
import { useState } from "react";
import { authClient } from "../lib/auth-client";
import { Dialog, DialogContent } from "./ui/account-controls";

export type AccountSummary = {name:string; email:string; company:string|null; image:string|null};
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
  return <Dialog.Root><Dialog.Trigger className="avatar-trigger" aria-label="Open your account">
    {account.image && !broken ? <img src={account.image} alt="" width={36} height={36} referrerPolicy="no-referrer" onError={()=>setBroken(true)}/> : (account.name || account.email).slice(0,1).toUpperCase()}
  </Dialog.Trigger><DialogContent><Dialog.Title>Your account</Dialog.Title>
    <Dialog.Description>Signed in to Atomic Billboard</Dialog.Description>
    <dl>{[["Name",account.name],["Email",account.email],["Company",account.company]].map(([label,value])=>
      <div key={label}><dt>{label}</dt><dd>{value || "Profile setup pending"}</dd></div>)}</dl>
    <button onClick={signOut} disabled={busy}>{busy?"Signing out…":"Sign out"}</button>
    {failed && <p role="alert">Could not sign out. Try again.</p>}
  </DialogContent></Dialog.Root>;
}
