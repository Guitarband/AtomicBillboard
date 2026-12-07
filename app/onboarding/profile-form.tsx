"use client";
import { useEffect, useRef, useState, type FormEvent } from "react";
import type { ResearchProfile } from "../../lib/research-profile";
import { StepProgress } from "../ui/account-controls";

const questions = [
  {title:"Your organisation",fields:[
    {key:"name",label:"Your name",max:100,auto:"name"},
    {key:"company",label:"Company or institution",max:120,auto:"organization"}]},
  {title:"Your work",fields:[
    {key:"role",label:"What is your role?",max:100,auto:"organization-title"},
    {key:"department",label:"Which department do you work in?",max:100},
    {key:"responsibilities",label:"What tasks take up your time?",max:500,hint:"For example, reviewing loan applications and resolving credit exceptions."}]},
  {title:"Your corporate interests",fields:[
    {key:"goal",label:"Which problem would you like to explore first? (optional)",max:200,hint:"For example, reducing the time to a credit decision."}]}
] as const;

export function ProfileForm({profile,email,next,name}: {name:string;profile?:ResearchProfile;email:string;next:string}) {
  const [ready,setReady]=useState(false);
  useEffect(()=>setReady(true),[]);
  const [step,setStep]=useState(0);
  const [values,setValues]=useState({...profile,name:profile?.name || name});
  const [busy,setBusy]=useState(false);
  const [message,setMessage]=useState("");
  const heading=useRef<HTMLHeadingElement>(null);
  function move(index:number) {
    setStep(index);
    setMessage("");
    requestAnimationFrame(()=>heading.current?.focus());
  }
  async function submit(event:FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (step<questions.length-1) {move(step+1);return;}
    setBusy(true);
    try {
      const response=await fetch("/api/research-profile",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({...values,goal:values.goal || ""})});
      if (!response.ok) throw new Error();
      location.assign(next);
    } catch {setMessage("Your answers are still here. Please try saving again.");setBusy(false);}
  }
  return <form onSubmit={submit}>
    <small>Step {step+1} of {questions.length}</small>
    <StepProgress step={step+1} total={questions.length}/>
    <div className="setup-group" key={step}>
      <h2 ref={heading} tabIndex={-1}>{questions[step].title}</h2>
      {step===0 && <label>Verified email<input value={email} readOnly/></label>}
      {questions[step].fields.map(q=><label key={q.key}>{q.label}
        {"hint" in q ? <textarea value={values[q.key] || ""} placeholder={q.hint} maxLength={q.max} required={q.key!=="goal"}
          onChange={e=>setValues({...values,[q.key]:e.target.value})}/> :
          <input disabled={!ready} value={values[q.key] || ""} maxLength={q.max} required pattern=".*\S.*" autoComplete={"auto" in q?q.auto:undefined}
            onChange={e=>setValues({...values,[q.key]:e.target.value})}/>}
      </label>)}
    </div>
    {step>0 && <button type="button" className="secondary" disabled={busy} onClick={()=>move(step-1)}>Back</button>}{" "}
    <button disabled={!ready || busy}>{busy?"Saving…":step===2?"Save and continue":"Continue"}</button>
    {message && <p role="alert">{message}</p>}
  </form>;
}
