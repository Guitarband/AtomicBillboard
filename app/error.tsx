"use client";

import { useEffect, useState, useRef } from "react";

export default function ErrorPage({ error }: { error: Error & { digest?: string } }) {
  const [status,setStatus] = useState<"saving"|"saved"|"failed"|"stayed">("saving");
  const [attempt,retry] = useState(0);
  const incident = useRef("");
  useEffect(() => {
    let active = true;
    let timer: ReturnType<typeof setTimeout>;
    async function send() {
      try {
        incident.current ||= crypto.randomUUID();
        const response = await fetch("/api/error-log",{method:"POST",headers:{"Content-Type":"application/json"},
          signal:AbortSignal.timeout(10000),body:JSON.stringify({id:incident.current,route:location.pathname.slice(0,256),
            message:error.message.slice(0,1500),digest:error.digest})});
        if (!response.ok) throw new Error();
        const receipt = await response.json();
        if (receipt.id !== incident.current) throw new Error();
        if (!active) return;
        setStatus("saved");
        const destination = receipt.destination === "/dashboard" && location.pathname !== "/dashboard" ? "/dashboard" : "/";
        const previous = Number(sessionStorage.getItem("billboard.last-error-redirect"));
        if (Date.now() - previous < 15000) {
          setStatus("stayed");
          return;
        }
        timer = setTimeout(() => {
          sessionStorage.setItem("billboard.last-error-redirect",String(Date.now()));
          location.replace(destination);
        },2000);
      } catch { if (active) setStatus("failed"); }
    }
    void send();
    return () => { active=false; clearTimeout(timer); };
  },[error,attempt]);
  return <main style={{maxWidth:560,margin:"12vh auto",padding:"24px",fontFamily:"system-ui",color:"#172d43"}}>
    <h1>Something went wrong</h1>
    <p role="status">{status === "saving" ? "Saving an error report…" : status === "saved" ? "Report saved. Returning you to Billboard…" : status === "stayed" ? "Report saved. The recovery page also encountered an error." : "The report could not be saved. You can retry or return home."}</p>
    {status === "failed" && <button onClick={()=>{setStatus("saving"); retry(n=>n+1);}}>Retry report</button>}
    <p><a href="/">Return home</a></p>
  </main>;
}
