import "server-only";
import { cache } from "react";
import { headers } from "next/headers";
import { auth } from "./auth";
import { db } from "./db";

export type ResearchProfile = {name:string;role:string;department:string;company:string|null;responsibilities:string|null;goal:string|null};
export const researchSession = cache(async () => auth.api.getSession({headers:await headers()}));
export const researchProfile = cache(async (userId: string) => {
  const [profile] = await db.$queryRaw<ResearchProfile[]>`SELECT "name","role","department","company","responsibilities","goal" FROM "ResearchProfile" WHERE "userId"=${userId}`;
  return profile;
});
export async function researchContext() {
  const session = await researchSession();
  return session?.user.emailVerified ? researchProfile(session.user.id) : undefined;
}
