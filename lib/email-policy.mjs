const forbidden = new Set(["gmail.com","googlemail.com","outlook.com","hotmail.com","live.com","msn.com","yahoo.com","yahoo.co.uk","icloud.com","me.com","aol.com","proton.me","protonmail.com","yandex.com","mail.com","gmx.com","zoho.com"]);
export function emailDomain(email) { if(typeof email!=="string" || !/^[^@\s]+@[^@\s]+$/.test(email)) return null; const domain=email.trim().toLowerCase().split("@")[1]; if (!/^(?=.{1,253}$)(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/.test(domain)) return null; if ([...forbidden].some(d=>domain===d || domain.endsWith("."+d))) return null; return domain; }

// Academic namespaces supported during the student trial. Other schools can
// still use the existing exact-domain approval process.
export function studentTrialDomain(domain, until = process.env.STUDENT_SIGN_IN_UNTIL ?? "2027-01-01T00:00:00Z", now = Date.now()) {
  return typeof domain === "string" && now < Date.parse(until) &&
    /(?:^|\.)(?:edu|edu\.au|ac\.uk|ac\.nz|ac\.in|edu\.in)$/.test(domain);
}
