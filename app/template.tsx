"use client";

import { useEffect, useRef, type ReactNode } from "react";

const bars = "meter, .rank-track i, .pattern-scale b";
const panels = "main h1, .landing-section > h2, .landing-workflow li, .landing-examples li, .tool-intro > p, .task-details .detail-section";
const targets = bars + ", " + panels;

export default function Template({ children }: { children: ReactNode }) {
  const surface = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const root = surface.current;
    if (!root) return;
    let disposed = false;
    let cleanup: (() => void) | undefined;
    void import("gsap").then(({ gsap }) => {
      if (disposed) return;
      const media = gsap.matchMedia();
      media.add("(prefers-reduced-motion: no-preference)", () => {
        const seen = new WeakSet<Element>();
        const active = new Map<Element, gsap.core.Tween>();
        const observer = new IntersectionObserver(entries => {
          for (const { target, isIntersecting } of entries) {
            if (!isIntersecting || !root.contains(target)) continue;
            observer.unobserve(target);
            const motion = target.matches(bars)
              ? { clipPath: "inset(0 100% 0 0)", duration: .55, clearProps: "clipPath" }
              : { y: 5, opacity: .76, duration: .3, clearProps: "transform,opacity" };
            active.set(target, gsap.from(target, { ...motion, ease: "power2.out",
              onComplete: () => { active.delete(target); } }));
          }
        });
        function register(element: Element) {
          if (!seen.has(element)) {
            seen.add(element);
            observer.observe(element);
          }
        }
        function scan(element: Element) {
          if (element.matches(targets)) register(element);
          element.querySelectorAll(targets).forEach(register);
        }
        scan(root);
        const updates = new MutationObserver(records => {
          for (const record of records) {
            record.addedNodes.forEach(node => { if (node instanceof Element) scan(node); });
          }
        });
        updates.observe(root, { childList: true, subtree: true });
        return () => {
          updates.disconnect();
          observer.disconnect();
          active.forEach(tween => tween.revert());
        };
      });
      cleanup = () => media.revert();
    });
    return () => { disposed = true; cleanup?.(); };
  }, []);
  return <div ref={surface}>{children}</div>;
}
