import "server-only";
import { cache } from "react";
import { headers } from "next/headers";
import { auth } from "./auth";
import { db } from "./db";

export type ResearchProfile = {name:string;role:string;department:string};
export const researchSession = cache(async () => auth.api.getSession({headers:await headers()}));
export async function researchProfile(userId: string) {
  const [profile] = await db.$queryRaw<ResearchProfile[]>`SELECT "name","role","department" FROM "ResearchProfile" WHERE "userId"=${userId}`;
  return profile;
}
export async function researchContext() {
  const session = await researchSession();
  return session?.user.emailVerified ? researchProfile(session.user.id) : undefined;
}
