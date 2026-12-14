"use client";

// Video hero, ported from assets/photos/Hero/preloader.html: looping burnout video, cursor parallax and light,
// copy rises in after the intro and sinks into shadow as you scroll on.
import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(useGSAP, ScrollTrigger);

export default function Hero() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const el = root.current;
      if (!el) return;
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const items = el.querySelectorAll(".hero-in");
      const video = el.querySelector<HTMLVideoElement>(".hero-bg");

      if (reduce) {
        video?.pause();
        return;
      }
      el.classList.add("is-live");
      gsap.set(items, { opacity: 0, y: 26 });
      const play = () => gsap.to(items, { opacity: 1, y: 0, duration: 0.9, stagger: 0.12, ease: "power3.out" });
      if (window.__introDone) play();
      else window.addEventListener("intro:done", play, { once: true });

      // cursor parallax + soft light
      const wrap = el.querySelector<HTMLElement>(".hero-bgwrap")!;
      const mx = gsap.quickTo(wrap, "x", { duration: 1.2, ease: "power3.out" });
      const my = gsap.quickTo(wrap, "y", { duration: 1.2, ease: "power3.out" });
      const onMove = (e: PointerEvent) => {
        const nx = e.clientX / window.innerWidth - 0.5;
        const ny = e.clientY / window.innerHeight - 0.5;
        mx(-nx * 26);
        my(-ny * 18);
        el.style.setProperty("--lx", `${(e.clientX / window.innerWidth) * 100}%`);
        el.style.setProperty("--ly", `${(e.clientY / window.innerHeight) * 100}%`);
      };
      window.addEventListener("pointermove", onMove, { passive: true });

      // sink into shadow on scroll
      gsap
        .timeline({ scrollTrigger: { trigger: el, start: "top top", end: "bottom top", scrub: true } })
        .to(".hero-cover", { opacity: 0.85, ease: "none" }, 0)
        .to(".hero-inner", { y: -60, scale: 0.95, opacity: 0, ease: "none" }, 0);

      // make sure the loop plays after the first interaction (autoplay policies)
      const unlock = () => {
        if (video && video.paused) video.play().catch(() => {});
      };
      window.addEventListener("pointerdown", unlock, { once: true });

      return () => {
        window.removeEventListener("pointermove", onMove);
        window.removeEventListener("pointerdown", unlock);
        window.removeEventListener("intro:done", play);
      };
    },
    { scope: root }
  );

  return (
    <section ref={root} className="hero" aria-labelledby="hero-title">
      <div className="hero-bgwrap">
        <video className="hero-bg" autoPlay muted loop playsInline preload="auto" poster="/media/hero-loop-poster.jpg">
          <source src="/media/hero-loop.mp4" type="video/mp4" />
        </video>
      </div>
      <div className="hero-scrim" />
      <div className="hero-glow" />
      <div className="hero-light" />
      <div className="hero-cover" />
      <div className="hero-inner">
        <p className="hero-eyebrow hero-in">Formula Student · Electric · SVNIT</p>
        <h1 id="hero-title" className="hero-head hero-in">
          Rise. Race. <b>Repeat.</b>
        </h1>
        <p className="hero-sub hero-in">Student-built. Fully electric. Ashwath, engineered from a blank sheet to the grid.</p>
        <a className="hero-cta hero-in" href="/ashwath">
          Discover the car
        </a>
      </div>
      <a className="hero-scroll hero-in" href="#about" aria-label="Scroll down">
        Scroll
        <span />
      </a>
    </section>
  );
}
