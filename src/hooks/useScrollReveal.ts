import { useEffect } from "react";
import { useLocation } from "react-router-dom";

const SELECTOR = "main section, main [data-reveal], .pp-card";

/**
 * One-shot scroll reveals: elements below the fold fade and rise into view
 * once, using only opacity/transform. Elements already on screen are left
 * alone so nothing flashes; reduced-motion visitors get no animation.
 */
export function useScrollReveal() {
  const { pathname } = useLocation();
  useEffect(() => {
    if (typeof window === "undefined" || !("IntersectionObserver" in window)) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          const el = e.target as HTMLElement;
          el.classList.add("is-revealed");
          io.unobserve(el);
        }
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.08 },
    );

    const scan = () => {
      const vh = window.innerHeight;
      document.querySelectorAll<HTMLElement>(SELECTOR).forEach((el) => {
        if (el.dataset.revealDone) return;
        el.dataset.revealDone = "1";
        // Nested sections reveal with their parent.
        if (el.parentElement?.closest(".pp-reveal:not(.is-revealed)")) return;
        if (el.getBoundingClientRect().top < vh * 0.92) return;
        const siblings = el.classList.contains("pp-card") ? Array.from(el.parentElement?.children ?? []) : [];
        const idx = siblings.indexOf(el);
        if (idx > 0) el.style.setProperty("--reveal-delay", `${Math.min(idx % 4, 3) * 60}ms`);
        el.classList.add("pp-reveal");
        io.observe(el);
      });
    };

    scan();
    let raf = 0;
    const mo = new MutationObserver(() => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(scan);
    });
    mo.observe(document.body, { childList: true, subtree: true });
    return () => {
      mo.disconnect();
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [pathname]);
}

export const ScrollReveal = () => {
  useScrollReveal();
  return null;
};
