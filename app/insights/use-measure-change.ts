"use client";

import { useEffect, useRef } from "react";

// Emphasise changed measurements without animating through invented values.
export function useMeasureChange(signature: string) {
  const ref = useRef<HTMLDListElement>(null);
  const previous = useRef(signature);
  useEffect(() => {
    if (previous.current === signature) return;
    previous.current = signature;
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (media.matches) return;
    let active = true;
    let cleanup: (()=>void) | undefined;
    void import("gsap").then(({gsap})=>{
      if (!active || !ref.current || media.matches) return;
      const ctx = gsap.context(()=>{ gsap.from("dd",{y:3,opacity:.7,duration:.2,clearProps:"transform,opacity"}); },ref);
      cleanup = ()=>ctx.revert();
    });
    return ()=>{active=false;cleanup?.();};
  },[signature]);
  return ref;
}
