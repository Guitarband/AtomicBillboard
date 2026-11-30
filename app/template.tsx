"use client";
import { useEffect, useRef, type ReactNode } from "react";

export default function Template({ children }: { children: ReactNode }) {
  const surface = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (motion.matches) return;
    let active = true;
    let revert: (() => void) | undefined;
    void import("gsap").then(({gsap})=>{
      if (!active || motion.matches || !surface.current) return;
      const heading = surface.current.querySelector("main h1");
      if (!heading) return;
      const ctx = gsap.context(()=>{ gsap.from(heading,{y:4,opacity:.75,duration:.24,clearProps:"transform,opacity"}); });
      revert = ()=>ctx.revert();
    });
    return ()=>{ active=false; revert?.(); };
  }, []);
  return <div ref={surface}>{children}</div>;
}
