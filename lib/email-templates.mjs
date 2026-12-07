const escape = value => String(value).replace(/[&<>"']/g, c => ({
  "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;"
})[c]);

function greeting(name) {
  return name?.trim() ? "Hi " + name.trim().slice(0,100) + "," : "Hello,";
}

function layout(title, preview, content, footer) {
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title}</title></head>
<body style="margin:0;background:#eef2f1;color:#192f40;font:16px/1.5 Arial,Helvetica,sans-serif">
<div style="display:none;max-height:0;overflow:hidden;mso-hide:all">${preview}</div>
<table role="presentation" width="100%" cellspacing="0" cellpadding="0"><tr><td align="center" style="padding:16px 8px">
<!--[if mso]><table role="presentation" width="560"><tr><td><![endif]-->
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:560px;background:#fff;text-align:left">
<tr><td bgcolor="#172d43" style="padding:18px 24px;color:#fff;font-size:20px;font-weight:bold">Atomic Billboard</td></tr>
<tr><td style="padding:24px">${content}</td></tr>
<tr><td style="border-top:1px solid #d6dfdd;padding:16px 24px;color:#465d60;font-size:13px">${footer}</td></tr>
</table><!--[if mso]></td></tr></table><![endif]-->
</td></tr></table></body></html>`;
}

export function otpEmail({ name, otp }) {
  const subject = "Your Billboard sign-in code";
  const hello = name?.trim() ? `Welcome back, ${name.trim().slice(0,100)}.` : "Welcome.";
  const footer = "If you didn’t request this code, you can ignore this email.";
  return { subject, text: `${hello}\n\nHere is your one-time login PIN for Atomic Billboard: ${otp}\n\nEnter this PIN in the sign-in page you have open. It expires in 10 minutes. Never share it with anyone.\n\n${footer}`,
    html: layout(subject,"Use this code to finish signing in.",`
      <h1 style="font-size:26px;line-height:1.2">${escape(hello)}</h1>
      <p>Here is your one-time login PIN for Atomic Billboard.</p>
      <p style="margin:20px 0;background:#edf4ef;border-left:4px solid #29664e;padding:14px 10px;color:#173f31;font:700 28px/1.3 Consolas,monospace;letter-spacing:2px;text-align:center">${escape(otp)}</p>
      <p style="margin-bottom:0">Enter it on the sign-in page you have open. This PIN expires in <strong>10 minutes</strong>. Never share it with anyone.</p>`,footer) };
}

export function welcomeEmail(name, origin) {
  const base = new URL(origin).origin;
  const links = [
    ["Explore your role","See which parts of your work AI could assist and where human judgment matters.","/insights/scores?choose=1"],
    ["Investigate a business problem","Describe a bottleneck and find workflows that could help you address it.","/insights/planner"],
    ["Browse the research dashboard","Compare departments and discover a research question for your team.","/dashboard"]
  ];
  const hello = greeting(name);
  const intro = "Welcome to Atomic Billboard. Think of one task that slowed you down this week. You can start there, follow it to a role, and see what a change would mean for the people doing the work.";
  const subject = "Welcome to Atomic Billboard";
  return {subject, text:[hello,intro,...links.map(([label,desc,path])=>label+" — "+desc+"\n"+base+path)].join("\n\n"),
    html:layout(subject,"Three places to begin exploring your work.",`<p style="margin:0">${escape(hello)}</p>
      <h1 style="font-size:28px;line-height:1.2;margin:12px 0">Welcome to Billboard.</h1><p>${intro.slice("Welcome to Atomic Billboard. ".length)}</p>
      ${links.map(([label,desc,path])=>`<div style="border-top:1px solid #cedbd5;padding:12px 0"><a style="display:inline-block;color:#20543f;padding:5px 0;font-size:18px;font-weight:bold" href="${escape(base+path)}">${label} &rarr;</a><p style="margin:2px 0;color:#425962">${desc}</p></div>`).join("")}`,
    "You’re receiving this welcome because you signed in to Atomic Billboard.")};
}
