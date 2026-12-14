"use client";

// The real car with its callouts.
// Desktop: it takes the place of the chassis drawing inside the pinned Blueprint scene (see Blueprint.tsx).
// Desktop with reduced motion: this standalone section, after the drawing. Phones leave it out, since the
// Ashwath card further down already shows the car.
import Image from "next/image";
import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { carCallouts } from "@/lib/site";

gsap.registerPlugin(useGSAP, ScrollTrigger);

/** The 3:2 photo with dots, lines and labels; everything is placed in % of the photo. */
export function CarPhoto() {
  return (
    <div className="cr-frame">
      <div className="cr-photo">
        <Image
          src="/images/ashwath-built.webp"
          alt="Ashwath in full side view in the pit lane, phoenix livery, race number EV-15"
          width={1280}
          height={853}
          sizes="100vw"
        />
      </div>
      <div className="cr-scrim" />
      <svg className="cr-lines" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        {carCallouts.map((c) => (
          <line key={c.label} pathLength={1} x1={c.x} y1={c.y} x2={c.x} y2={c.ly} />
        ))}
      </svg>
      <ol className="cr-callouts">
        {carCallouts.map((c, i) => (
          <li key={c.label} style={{ ["--x" as string]: `${c.x}%`, ["--y" as string]: `${c.y}%`, ["--ly" as string]: `${c.ly}%` }}>
            <span className={`cr-dot ${c.cog ? "is-cog" : ""}`} aria-hidden="true">
              <b>{i + 1}</b>
            </span>
            <span className={`cr-label ${c.ly < c.y ? "is-up" : "is-down"} ${c.align === "right" ? "is-right" : ""}`}>
              <span className="cr-k">{c.label}</span>
              <span className="cr-v">{c.value}</span>
            </span>
          </li>
        ))}
      </ol>
    </div>
  );
}

export default function CarReveal() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const el = root.current!;
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const q = gsap.utils.selector(el);
      const fig = q(".cr-figure")[0];

      gsap.fromTo(
        fig,
        { clipPath: "inset(10% 9% 10% 9%)" },
        { clipPath: "inset(0% 0% 0% 0%)", ease: "none", scrollTrigger: { trigger: fig, start: "top 92%", end: "top 22%", scrub: 0.6 } },
      );
      gsap
        .timeline({ scrollTrigger: { trigger: fig, start: "top 60%", toggleActions: "play none none reverse" } })
        .fromTo(q(".cr-dot"), { scale: 0, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.45, stagger: 0.08, ease: "back.out(2.4)" });
    },
    { scope: root },
  );

  return (
    <section ref={root} className="cr" aria-labelledby="cr-title">
      <div className="cr-head wrap">
        <h2 id="cr-title" className="cr-title">
          Then we built it.
        </h2>
        <p className="cr-lede">
          The same frame, finished, in the pit lane at Buddh International Circuit for Supra SAE India 2026.
        </p>
      </div>

      <figure className="cr-figure">
        <CarPhoto />
      </figure>

      <ol className="cr-list wrap">
        {carCallouts.map((c) => (
          <li key={c.label}>
            <span className="cr-k">{c.label}</span>
            <span className="cr-v">{c.value}</span>
          </li>
        ))}
      </ol>
    </section>
  );
}
