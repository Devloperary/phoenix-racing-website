"use client";

// Text and cards rise into place as they scroll into view, on every page.
// Heroes, the Garage blueprint and the Ashwath page keep their own animations.
import { useEffect } from "react";
import { usePathname } from "next/navigation";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const TARGETS = [
  ".sec h2", ".sec h3", ".sec-head p", ".sec .plain", ".sec .intro-text", ".sec li", ".sec dl > div",
  ".sec .more", ".sec .btn", ".sec figure", ".sec .mail-big", ".sec .captain", ".sec .addr",
  ".show-card > *", ".show-deck", ".partners-run h2", ".partners-run .more",
  ".ft-top > *", ".ft-cols > *",
  ".np-body > *",
].map((t) => (t.startsWith(".ft") ? `footer ${t}` : `main ${t}`)).join(",");

export default function ScrollReveal() {
  const path = usePathname();
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    // only what is still below the fold gets hidden, so nothing already on screen blinks out
    const els = gsap.utils
      .toArray<HTMLElement>(TARGETS)
      .filter((el) => !el.closest(".marquee, .show-stack, .gallery-strip, .show-run, .mgrid, .shutter, .dw, .tl") && el.getBoundingClientRect().top > window.innerHeight);
    gsap.set(els, { opacity: 0, y: 28 });
    const batch = ScrollTrigger.batch(els, {
      start: "top 90%",
      once: true,
      onEnter: (b) => gsap.to(b, { opacity: 1, y: 0, duration: 0.8, ease: "power3.out", stagger: 0.06, overwrite: true }),
    });
    const shutters = ScrollTrigger.batch(".shutter", {
      start: "top 92%",
      once: true,
      onEnter: (b) => b.forEach((el, i) => setTimeout(() => el.classList.add("is-open"), i * 90)),
    });
    return () => {
      batch.forEach((t) => t.kill());
      shutters.forEach((t) => t.kill());
      gsap.set(els, { clearProps: "opacity,transform" });
    };
  }, [path]);
  return null;
}
