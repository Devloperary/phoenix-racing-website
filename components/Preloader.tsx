"use client";

// Front-page opening:
// telemetry counter 000→100 → the crest lands in the centre → shrinks into the header →
// Ashwath drives in from the right, brakes, then launches off left and pulls the black away
// to reveal the hero loop behind it.
// Plays on every load of the front page. With reduced motion (common on phones) a calm version plays instead.
import Image from "next/image";
import { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(useGSAP);

declare global {
  interface Window {
    __introDone?: boolean;
  }
}

// While the opener plays the page must not move: overflow alone doesn't stop touch scrolling on phones,
// so touch, wheel and scroll keys are blocked too until finish().
const block = (e: Event) => e.preventDefault();
const KEYS = new Set(["ArrowUp", "ArrowDown", "PageUp", "PageDown", "Home", "End", " "]);
const blockKeys = (e: KeyboardEvent) => KEYS.has(e.key) && e.preventDefault();
function lock() {
  document.documentElement.style.overflow = "hidden";
  document.body.style.overflow = "hidden";
  window.addEventListener("touchmove", block, { passive: false });
  window.addEventListener("wheel", block, { passive: false });
  window.addEventListener("keydown", blockKeys);
}
function unlock() {
  document.documentElement.style.overflow = "";
  document.body.style.overflow = "";
  window.removeEventListener("touchmove", block);
  window.removeEventListener("wheel", block);
  window.removeEventListener("keydown", blockKeys);
}

function finish() {
  window.__introDone = true;
  document.documentElement.classList.add("intro-seen");
  unlock();
  window.dispatchEvent(new Event("intro:done"));
}

export default function Preloader() {
  const ref = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const root = ref.current;
      if (!root) return;
      const seen = document.documentElement.classList.contains("intro-seen");
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (seen) {
        root.style.display = "none";
        finish();
        return;
      }

      if ("scrollRestoration" in history) history.scrollRestoration = "manual";
      window.scrollTo(0, 0);
      lock();

      const pre = root.querySelector<HTMLElement>(".pl")!;
      const fill = pre.querySelector<HTMLElement>(".pl-bar__fill")!;
      const bar = pre.querySelector<HTMLElement>(".pl-bar")!;
      const morph = pre.querySelector<HTMLElement>(".pl-morph")!;
      const flash = pre.querySelector<HTMLElement>(".pl-flash")!;
      const logo = pre.querySelector<HTMLElement>(".pl-logo")!;
      const count = pre.querySelector<HTMLElement>(".pl-count")!;
      const label = pre.querySelector<HTMLElement>(".pl-label")!;
      const digits = Array.from(pre.querySelectorAll<HTMLElement>(".pl-count .d"));
      const car = root.querySelector<HTMLElement>(".pl-car")!;
      const carImg = root.querySelector<HTMLElement>(".pl-car-img")!;
      const shadow = root.querySelector<HTMLElement>(".pl-car-shadow")!;
      const streaks = Array.from(root.querySelectorAll<HTMLElement>(".pl-streak"));
      const blur = root.querySelector<SVGFEGaussianBlurElement>("#pl-motion feGaussianBlur")!;
      const ground = pre.querySelector<HTMLElement>(".pl-ground")!;
      const skip = root.querySelector<HTMLButtonElement>(".pl-skip")!;
      const last = ["0", "0", "0"];

      const setNum = (v: number) => {
        const s = String(Math.max(0, Math.min(100, Math.round(v)))).padStart(3, "0");
        for (let i = 0; i < 3; i++) {
          if (s[i] !== last[i]) {
            last[i] = s[i];
            digits[i].textContent = s[i];
            gsap.fromTo(
              digits[i],
              { yPercent: 60, filter: "blur(14px)", opacity: 0.15 },
              { yPercent: 0, filter: "blur(0px)", opacity: 1, duration: 0.28, ease: "power3.out", overwrite: true },
            );
          }
        }
      };

      gsap.set([bar, logo, flash], { xPercent: -50, yPercent: -50 });

      // Reduce motion (common on phones): a calm version. The count fills, the crest fades in, the screen fades
      // away. Nothing slides or blurs, and the car stays parked.
      if (reduce) {
        gsap.set(logo, { opacity: 0, scale: 1 });
        gsap.set(flash, { opacity: 0 });
        gsap.set([root.querySelector(".pl-road"), ground], { display: "none" });
        const k = { v: 0 };
        const calm = gsap.timeline({
          onComplete: () => {
            const h = document.querySelector<HTMLElement>(".site-header .brand img");
            if (h) h.style.opacity = "1";
            document.documentElement.classList.add("nav-in");
            root.style.display = "none";
            finish();
          },
        });
        calm
          .to(label, { opacity: 1, duration: 0.3 }, 0)
          .to(k, {
            v: 100,
            duration: 1.2,
            ease: "power1.inOut",
            onUpdate: () => {
              fill.style.transform = `scaleX(${k.v / 100})`;
              String(Math.round(k.v)).padStart(3, "0").split("").forEach((d, i) => (digits[i].textContent = d));
            },
          }, 0)
          .add(() => (label.textContent = "Ready to drive"))
          .to([count, label, bar], { opacity: 0, duration: 0.3 }, "+=0.2")
          .to(logo, { opacity: 1, duration: 0.4 })
          .to(root, { opacity: 0, duration: 0.5 }, "+=0.4");
        gsap.to(skip, { autoAlpha: 1, duration: 0.3, delay: 0.6 });
        skip.addEventListener("click", () => calm.progress(1));
        return unlock;
      }
      gsap.set(logo, { opacity: 0, scale: 0.6 });
      gsap.set(flash, { scale: 0 });
      gsap.set(car, { xPercent: 0, x: () => window.innerWidth, visibility: "hidden" });
      gsap.set(shadow, { opacity: 0 });
      gsap.set(ground, { scaleX: 0 });
      gsap.set(streaks, { scaleX: 0, opacity: 0 });

      const c = { v: 0 };
      const upd = () => {
        fill.style.transform = `scaleX(${c.v / 100})`;
        setNum(c.v);
      };
      const headerLogo = () => document.querySelector<HTMLElement>(".site-header .brand img");
      const mb = { x: 0 };
      const setBlur = () => blur.setAttribute("stdDeviation", `${mb.x.toFixed(1)} 0`);

      // the black layer is wiped away from the right, just behind the car's tail
      const wipe = () => {
        const r = carImg.getBoundingClientRect();
        const right = Math.max(0, Math.min(window.innerWidth, window.innerWidth - r.right + r.width * 0.12));
        pre.style.clipPath = `inset(0 ${right}px 0 0)`;
      };

      const done = () => {
        const h = headerLogo();
        if (h) h.style.opacity = "1";
        document.documentElement.classList.add("nav-in");
        root.style.display = "none";
        finish();
      };

      const tl = gsap.timeline({ onComplete: done });

      // 1. counter
      tl.to(label, { opacity: 1, duration: 0.4 }, 0)
        .to(c, { v: 23, duration: 0.4, ease: "power2.out", onUpdate: upd })
        .to(c, { v: 23, duration: 0.22, onUpdate: upd })
        .to(c, { v: 55, duration: 0.6, ease: "power1.in", onUpdate: upd })
        .to(c, { v: 81, duration: 0.45, ease: "power3.out", onUpdate: upd })
        .to(c, { v: 92, duration: 0.5, ease: "none", onUpdate: upd })
        .to(c, { v: 100, duration: 0.38, ease: "power4.out", onUpdate: upd });

      tl.add(() => {
        label.textContent = "Ready to drive";
      });

      // 2. bar collapses into a flash, the crest lands in the centre
      tl.to([count, label], { opacity: 0, duration: 0.25 }, "+=0.35")
        .to(bar, { scaleX: 0, duration: 0.3, ease: "power4.in" }, "<")
        .to(flash, { scale: 1, duration: 0.28, ease: "power4.in" }, "<")
        .to(flash, { opacity: 0, scale: 2.4, duration: 0.3, ease: "power2.out" })
        .to(logo, { opacity: 1, scale: 1, duration: 0.55, ease: "expo.out" }, "<")
        .addLabel("fly", "+=0.35");

      // 3. crest shrinks into the header
      const rel = () => {
        const l = logo.getBoundingClientRect();
        const t = headerLogo()?.getBoundingClientRect() ?? l;
        return { l, t };
      };
      tl.to(
        morph,
        {
          duration: 0.85,
          ease: "power3.inOut",
          x: () => {
            const { l, t } = rel();
            return t.left + t.width / 2 - (l.left + l.width / 2);
          },
          y: () => {
            const { l, t } = rel();
            return t.top + t.height / 2 - (l.top + l.height / 2);
          },
          scale: () => {
            const { l, t } = rel();
            return t.width / l.width;
          },
        },
        "fly",
      )
        .add(() => {
          const h = headerLogo();
          if (h) h.style.opacity = "1";
          gsap.set(logo, { opacity: 0 });
          document.documentElement.classList.add("nav-in");
        }, "fly+=0.86")
        .addLabel("car", "fly+=0.9");

      // 4. Ashwath drives in from the right and brakes in the centre
      const centreX = () => (window.innerWidth - car.offsetWidth) / 2;
      tl.set(car, { visibility: "visible" }, "car")
        .to(car, { x: centreX, duration: 1.05, ease: "expo.out" }, "car")
        .fromTo(mb, { x: 38 }, { x: 0, duration: 0.9, ease: "power2.out", onUpdate: setBlur }, "car")
        .to(shadow, { opacity: 1, duration: 0.6 }, "car+=0.3")
        .to(ground, { scaleX: 1, duration: 1.1, ease: "expo.out" }, "car+=0.1")
        .to(streaks, { scaleX: 1, opacity: 1, duration: 0.35, stagger: 0.04, ease: "power2.out" }, "car")
        .to(streaks, { opacity: 0, duration: 0.5, stagger: 0.04 }, "car+=0.55")
        // nose dips under braking
        .to(car, { rotation: -1.2, transformOrigin: "20% 100%", duration: 0.25, ease: "power2.out" }, "car+=0.55")
        .to(car, { rotation: 0, duration: 0.5, ease: "elastic.out(1, 0.45)" }, "car+=0.8")
        .addLabel("go", "car+=1.45");

      // 5. launches off left; the black is pulled away behind it, revealing the hero loop
      tl.to(car, { x: () => -car.offsetWidth * 1.15, duration: 0.95, ease: "power3.in", onUpdate: wipe }, "go")
        .to(mb, { x: 46, duration: 0.95, ease: "power3.in", onUpdate: setBlur }, "go")
        .to(shadow, { opacity: 0, duration: 0.3 }, "go")
        .to(skip, { autoAlpha: 0, duration: 0.3 }, "go");

      gsap.to(skip, { autoAlpha: 1, duration: 0.4, delay: 1 });
      skip.addEventListener("click", () => tl.progress(1));
      return unlock; // leaving the page mid-intro must not leave it locked
    },
    { scope: ref },
  );

  return (
    <div ref={ref} className="opening" aria-hidden="true">
      <svg className="pl-defs" width="0" height="0" aria-hidden="true">
        <filter id="pl-motion" x="-20%" y="0" width="140%" height="100%">
          <feGaussianBlur stdDeviation="0 0" />
        </filter>
      </svg>
      <div className="pl">
        <div className="pl-stage">
          <div className="pl-morph">
            <div className="pl-bar">
              <div className="pl-bar__fill" />
            </div>
            <div className="pl-flash" />
            <div className="pl-logo">
              <Image src="/brand/phoenix-logo.png" alt="" width={168} height={168} priority />
            </div>
          </div>
        </div>
        <div className="pl-ground" />
        <p className="pl-label">Precharge</p>
        <div className="pl-count">
          <span className="d">0</span>
          <span className="d">0</span>
          <span className="d">0</span>
        </div>
      </div>
      <div className="pl-road">
        <div className="pl-car">
          <div className="pl-car-shadow" />
          <span className="pl-streak" />
          <span className="pl-streak" />
          <span className="pl-streak" />
          <span className="pl-streak" />
          <Image className="pl-car-img" src="/images/ashwath-side.png" alt="" width={1182} height={533} priority />
          <Image className="pl-car-refl" src="/images/ashwath-side.png" alt="" width={1182} height={533} />
        </div>
      </div>
      <button className="pl-skip" type="button" tabIndex={-1}>
        Skip
      </button>
    </div>
  );
}
