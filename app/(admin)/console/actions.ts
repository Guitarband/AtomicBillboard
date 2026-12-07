"use server";
import { notFound } from "next/navigation";
import { revalidatePath } from "next/cache";
import { db } from "../../../lib/db";
import { auth } from "../../../lib/auth";
import { cachedSummary, interestSignals, requireAdmin } from "../../../lib/admin-console";
import { sendWelcomeEmail } from "../../../lib/otp-delivery.mjs";

export async function consoleAction(id:string, previous:string, form:FormData):Promise<string> {
  const actorId=await requireAdmin();
  const target=await db.user.findUnique({where:{id},select:{id:true,name:true,email:true,emailVerified:true}});
  if (!target) notFound();
  const action=form.get("action");
  if (action==="generate" || action==="refresh") {
    if(action==="generate" && await cachedSummary(id)) return "Showing saved summary.";
    if(!process.env.OPENAI_API_KEY) return "Set OPENAI_API_KEY to enable analysis.";
    const signals=await interestSignals(id);
    if(!Object.keys(signals).length) return "More recorded research activity is needed before generating a summary.";
    try {
      const result=await fetch("https://api.openai.com/v1/responses",{method:"POST",cache:"no-store",signal:AbortSignal.timeout(30000),
        headers:{Authorization:"Bearer "+process.env.OPENAI_API_KEY,"Content-Type":"application/json"},
        body:JSON.stringify({model:process.env.OPENAI_MODEL || "gpt-4.1-mini",store:false,max_output_tokens:350,
          instructions:"Summarize observed professional research topics using only the provided counts. Distinguish hypotheses from observations. Suggest one relevant Billboard feature and one optional follow-up question. Avoid personal or sensitive inferences. Use plain text under 120 words.",
          input:JSON.stringify(signals)})});
      if(!result.ok) return "AI analysis is unavailable. Check the API key, model and billing.";
      const payload=await result.json();
      const summary=payload.output?.flatMap((item:{content?:{type:string;text?:string}[]})=>item.content || [])
        .filter((part:{type:string})=>part.type==="output_text").map((part:{text:string})=>part.text).join("\n").trim();
      if(!summary) return "No summary was returned.";
      await db.auditEvent.create({data:{actorId,targetId:id,action:"console.interests",details:summary.slice(0,4000)}});
    } catch {return "Could not generate a summary. Try again.";}
  } else {
    if(action!=="otp" && action!=="welcome") return "Unknown action.";
    const phrase=action==="otp"?"SEND OTP":"SEND WELCOME";
    if(form.get("confirm")!=="yes" || form.get("phrase")!==phrase) return "Confirm the recipient and enter the exact phrase.";
    if(!target.emailVerified) return "The target email must be verified.";
    // A deterministic audit ID reserves one dispatch per user and action per minute.
    const event=await db.auditEvent.createMany({skipDuplicates:true,data:[{
      id:["console",action,id,Math.floor(Date.now()/60000)].join(":"),actorId,targetId:id,action:"console."+action,details:"Requested"
    }]});
    if(!event.count) return "A request was already made this minute.";
    try {
      if(action==="otp") await auth.api.sendVerificationOTP({body:{email:target.email,type:"sign-in"}});
      else {
        const origin=process.env.BETTER_AUTH_URL || (process.env.VERCEL_URL && "https://"+process.env.VERCEL_URL);
        if(!origin) return "Configure the application URL before sending.";
        await sendWelcomeEmail({email:target.email,name:target.name,origin});
      }
    } catch {return "Email delivery failed. Check the sender configuration and account eligibility.";}
    return "Email accepted for delivery.";
  }
  revalidatePath("/console/users/"+id);
  return "Summary saved.";
}
