"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import Lenis from "lenis";
import "lenis/dist/lenis.css";

/**
 * Light inertia for mouse-wheel scrolling and same-page links. Touch keeps its native
 * momentum, and visitors who prefer reduced motion get plain browser scrolling.
 */
export function SmoothScroll() {
  const lenisRef = useRef<Lenis | null>(null);
  const pathname = usePathname();

  useEffect(() => {
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

    const sync = () => {
      lenisRef.current?.destroy();
      lenisRef.current = reducedMotion.matches
        ? null
        : // Higher lerp = shorter glide (Lenis defaults to 0.1)
          new Lenis({ lerp: 0.14, autoRaf: true });
    };
    sync();
    reducedMotion.addEventListener("change", sync);

    // Runs before next/link, which would otherwise jump straight to the section
    const handleClick = (e: MouseEvent) => {
      const lenis = lenisRef.current;
      if (!lenis || e.defaultPrevented || e.button !== 0) return;
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;

      const link = (e.target as Element | null)?.closest?.("a[href]");
      if (!(link instanceof HTMLAnchorElement) || link.target === "_blank") return;

      const { origin, pathname: path, hash } = new URL(link.href);
      if (origin !== location.origin || path !== location.pathname || !hash) return;

      const section = document.getElementById(decodeURIComponent(hash.slice(1)));
      if (!section) return;

      e.preventDefault();
      if (hash !== location.hash) history.pushState(null, "", hash);
      lenis.scrollTo(section);
    };
    document.addEventListener("click", handleClick, { capture: true });

    return () => {
      document.removeEventListener("click", handleClick, { capture: true });
      reducedMotion.removeEventListener("change", sync);
      lenisRef.current?.destroy();
      lenisRef.current = null;
    };
  }, []);

  // Drop any leftover glide so a new page starts exactly where Next.js put it
  useEffect(() => {
    lenisRef.current?.scrollTo(window.scrollY, { immediate: true, force: true });
  }, [pathname]);

  return null;
}
