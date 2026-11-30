"use client";

import { useEffect, useRef } from "react";

export function LoadingSignal({ label }: { label: string }) {
  const indicator = useRef<HTMLElement>(null);
  useEffect(() => {
    let disposed = false;
    let cleanup: (() => void) | undefined;
    void import("gsap").then(({ gsap }) => {
      if (disposed || !indicator.current) return;
      const media = gsap.matchMedia();
      media.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.to(indicator.current, { x: 20, duration: .72, repeat: -1, yoyo: true, ease: "sine.inOut" });
      });
      cleanup = () => media.revert();
    });
    return () => { disposed = true; cleanup?.(); };
  }, []);
  return <span className="loading-signal" role="status"><i aria-hidden="true"><b ref={indicator}/></i>{label}</span>;
}
