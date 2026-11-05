/**
 * @file 05-source/frontend/app-classroom/src/routes/landing/use-reveal.ts
 * @purpose Reveal-on-scroll with ONE IntersectionObserver per page: adds `is-visible` once to every [data-reveal] element
 * @exports useReveal
 * @reuses -
 * @standards MOTION-MEDIA §1 (rung 0: CSS does the motion), rule 8 (content never hidden when motion is reduced), rule 4 (disconnect)
 * @change openspec/changes/add-public-landing
 */
import { useEffect, type RefObject } from "react";

/** Marks [data-reveal] descendants of `root` visible as they enter the viewport; everything shows at once without IO support. */
export function useReveal(root: RefObject<HTMLElement | null>): void {
  useEffect(() => {
    const host = root.current;
    if (!host) return undefined;
    const items = [...host.querySelectorAll<HTMLElement>("[data-reveal]")];
    // Already on screen at hydration → visible at once (no fade-out/fade-in flicker of prerendered content).
    for (const el of items) if (el.getBoundingClientRect().top < innerHeight) el.classList.add("is-visible");
    host.classList.add("reveal-ready"); // CSS only hides items once JS is ready → no-JS and prerender show everything
    if (typeof IntersectionObserver === "undefined") {
      for (const el of items) el.classList.add("is-visible");
      return undefined;
    }
    const io = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add("is-visible");
        io.unobserve(entry.target);
      }
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.12 });
    for (const el of items) io.observe(el);
    return () => { io.disconnect(); };
  }, [root]);
}
