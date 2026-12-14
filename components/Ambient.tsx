"use client";

// Light behind every page, seen wherever a section has no photo of its own:
// a floodlight from above that sweeps across as you scroll, two stage beams from the top corners, a cooler glow from below
// that swings the other way, a faint spotlight under the pointer, and fine grain so the
// gradients never band. Everything moves by transform only; with reduced motion it holds still.
import { useEffect, useRef } from "react";

export default function Ambient() {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const flood = el.querySelector<HTMLElement>(".amb-flood")!;
    const low = el.querySelector<HTMLElement>(".amb-low")!;
    const spot = el.querySelector<HTMLElement>(".amb-spot")!;
    const beams = el.querySelectorAll<HTMLElement>(".amb-beam");
    const fine = matchMedia("(pointer: fine)").matches;

    let mx = innerWidth / 2;
    let my = innerHeight / 2;
    let sx = mx;
    let sy = my;
    let raf = 0;

    const frame = () => {
      raf = 0;
      const max = document.documentElement.scrollHeight - innerHeight;
      const p = max > 0 ? scrollY / max : 0;
      const swing = Math.sin(p * Math.PI * 3); // three sweeps from top to bottom of a page
      flood.style.transform = `translate3d(${swing * 26}vw, 0, 0)`;
      low.style.transform = `translate3d(${-swing * 20}vw, 0, 0)`;
      // the two stage beams lean in and out as the floodlight sweeps
      beams[0].style.transform = `rotate(${-24 + swing * 7}deg)`;
      beams[1].style.transform = `rotate(${24 + swing * 7}deg)`;
      if (fine) {
        // ease the spotlight toward the pointer so it trails a little
        sx += (mx - sx) * 0.18;
        sy += (my - sy) * 0.18;
        spot.style.transform = `translate3d(${sx}px, ${sy}px, 0)`;
        if (Math.abs(mx - sx) > 0.5 || Math.abs(my - sy) > 0.5)
          raf = requestAnimationFrame(frame);
      }
    };
    const kick = () => {
      if (!raf) raf = requestAnimationFrame(frame);
    };
    const move = (e: PointerEvent) => {
      mx = e.clientX;
      my = e.clientY;
      el.classList.add("has-spot");
      kick();
    };
    const leave = () => el.classList.remove("has-spot");

    kick();
    addEventListener("scroll", kick, { passive: true });
    addEventListener("resize", kick);
    if (fine) {
      addEventListener("pointermove", move, { passive: true });
      document.documentElement.addEventListener("pointerleave", leave);
    }
    return () => {
      cancelAnimationFrame(raf);
      removeEventListener("scroll", kick);
      removeEventListener("resize", kick);
      removeEventListener("pointermove", move);
      document.documentElement.removeEventListener("pointerleave", leave);
    };
  }, []);

  return (
    <div className="amb" ref={root} aria-hidden="true">
      <span className="amb-flood" />
      <span className="amb-beam amb-beam-l" />
      <span className="amb-beam amb-beam-r" />
      <span className="amb-low" />
      <span className="amb-spot" />
    </div>
  );
}
