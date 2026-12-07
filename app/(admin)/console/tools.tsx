"use client";
import { useActionState, useState } from "react";
import { consoleAction } from "./actions";

export function ConsoleTools({id,email,hasSummary,enabled}:{id:string;email:string;hasSummary:boolean;enabled:boolean}) {
  const [selected,select]=useState<"otp"|"welcome"|null>(null);
  const [message,submit,pending]=useActionState(consoleAction.bind(null,id),"");
  const phrase=selected==="otp"?"SEND OTP":"SEND WELCOME";
  return <><form action={submit}><button name="action" value={hasSummary?"refresh":"generate"} disabled={!enabled || pending}>{hasSummary?"Refresh analysis":"Generate analysis"}</button></form>
    {!enabled && <p>AI analysis requires a server-side OpenAI API key.</p>}
    <h2>Email tools</h2>
    <button type="button" disabled={pending} onClick={()=>select("otp")}>Resend sign-in code</button>{" "}
    <button type="button" disabled={pending} onClick={()=>select("welcome")}>Resend welcome email</button>
    {selected && <form key={selected} action={data=>{submit(data);select(null);}}><input type="hidden" name="action" value={selected}/>
      <label className="check"><input required type="checkbox" name="confirm" value="yes"/>Send {selected==="otp"?"a new sign-in code":"the welcome email"} to {email}</label>
      <label>Type {phrase} to confirm<input name="phrase" autoComplete="off" pattern={phrase} required/></label>
      <button disabled={pending}>Confirm send</button>{" "}<button type="button" onClick={()=>select(null)}>Cancel</button></form>}
    <p role="status">{pending?"Working…":message}</p></>;
}
