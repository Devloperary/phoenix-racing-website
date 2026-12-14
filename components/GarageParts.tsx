"use client";

// The Garage (/garage), below the drawing: Ashwath, then what is inside it (children), then the stage of every
// earlier car, then how a car gets built.
import Image from "next/image";
import { useRef, type ReactNode } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import CarStage from "@/components/CarStage";
import { heroStats } from "@/lib/ashwath";
import { garageSteps } from "@/lib/site";

gsap.registerPlugin(useGSAP, ScrollTrigger);

export default function GarageParts({ children }: { children?: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const q = gsap.utils.selector(root);
      // each car slides in as it reaches the screen
      q(".gr-reveal").forEach((el: HTMLElement) => {
        const img = el.querySelector(".gr-photo");
        const tl = gsap.timeline({ scrollTrigger: { trigger: el, start: "top 80%", once: true } });
        if (img) {
          tl.fromTo(img, { clipPath: "inset(0 100% 0 0)" }, { clipPath: "inset(0 0% 0 0)", duration: 1.1, ease: "power3.inOut" });
          tl.from(img.querySelector("img"), { scale: 1.12, duration: 1.4, ease: "power3.out" }, 0);
        }
        tl.from(el.querySelectorAll(".gr-body > *"), { opacity: 0, y: 20, duration: 0.6, stagger: 0.06 }, 0.25);
      });
    },
    { scope: root },
  );

  return (
    <div ref={root} className="gr-rest">
      {/* phones: the big blueprint is left out, so the page gets its title here */}
      <header className="gr-phone-head wrap">
        <h1>The Garage</h1>
        <p>Ashwath inside and out, and every car before it.</p>
      </header>

      {/* the current car */}
      <section className="gr-feature gr-reveal wrap" aria-labelledby="gr-ashwath">
        <a href="/ashwath" className="gr-photo gr-photo-link" aria-label="Explore Ashwath">
          <Image src="/images/car/hero.webp" alt="Ashwath in three-quarter view outside the pits" width={1280} height={853} sizes="(max-width: 900px) 100vw, 60vw" priority />
        </a>
        <div className="gr-body">
          <p className="gr-tag">Current car</p>
          <h2 id="gr-ashwath" className="gr-name">
            Ashwath
          </h2>
          <p className="gr-kind">Electric Formula Student car, EV-15 at Supra SAE India 2026</p>
          <ul className="gr-stats">
            {heroStats.map((s) => (
              <li key={s.label}>
                <b>
                  {s.value}
                  {s.unit && <small>{s.unit}</small>}
                </b>
                <span>{s.label}</span>
              </li>
            ))}
          </ul>
          <a href="/ashwath" className="btn btn-solid">
            Explore Ashwath
          </a>
        </div>
      </section>

      {/* what is inside Ashwath */}
      {children}

      {/* Tadit and every car before it, on one stage */}
      <CarStage />

      {/* how every one of them got built */}
      <section className="band garage gr-how" aria-labelledby="gr-how">
        <div className="wrap">
          <h2 id="gr-how" className="h2">
            How each car gets built
          </h2>
          <p className="lede">Every season goes through the same six stages.</p>
          <ol className="steps">
            {garageSteps.map((s) => (
              <li key={s.title}>
                <h3>{s.title}</h3>
                <p>{s.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>
    </div>
  );
}
