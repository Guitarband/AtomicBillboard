"use client";
import { useTransition, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import { LoadingSignal } from "../loading-signal";

export function ResearchSearch({ children, className, button, pendingLabel }: {
  children: ReactNode; className: string; button: string; pendingLabel: string;
}) {
  const router = useRouter(), pathname = usePathname();
  const [pending, startTransition] = useTransition();
  return <form className={className} method="get" action={pathname} onSubmit={event=>{
    event.preventDefault();
    const query = new URLSearchParams();
    for (const [key,value] of new FormData(event.currentTarget)) if (typeof value === "string") query.append(key,value);
    startTransition(()=>router.push(pathname+"?"+query));
  }}>{children}<button type="submit" disabled={pending}>{pending ? <LoadingSignal label={pendingLabel}/> : button}</button></form>;
}
