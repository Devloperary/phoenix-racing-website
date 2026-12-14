"use client";

// "Ashwath, on paper": a general-arrangement drawing of the chassis.
// The frame line work is generated from the team's chassis CAD (assets/cad/chassis_new_step.STEP):
// silhouette and feature edges of every tube, in first-angle projection, real size in mm.
// Tyres are drawn as phantom (reference) lines only.
import { useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { blueprintParts, keyData } from "@/lib/site";
import { CarPhoto } from "@/components/CarReveal";
import { chainPath, drivePieces, sprocketCentres } from "@/lib/drivetrain";
import { TSAC_APART, TSAC_LABELS, tsacModulesEnd, tsacPieces } from "@/lib/tsac";

gsap.registerPlugin(useGSAP, ScrollTrigger);

// Sheet, in mm
const W = 4800;
const H = 2950;
const OX = 900; // elevation + plan: model X → sheet x
const GY = 1600; // elevation + front: ground line
const PY = 2230; // plan: vehicle centreline
const FX = 3580; // front view: vehicle centreline
const ROW = 64; // title block key-data row height

const el = (X: number, Z: number): [number, number] => [X + OX, GY - Z];
const pl = (X: number, Y: number): [number, number] => [X + OX, PY + Y];
const fr = (Y: number, Z: number): [number, number] => [Y + FX, GY - Z];

// generated from the CAD (see build note); bounds of each line-work file in model mm
const FRAME = {
  side: { x: -528.9 + OX, y: -1326.9 + GY, w: 2388.2, h: 1277.3 },
  top: { x: -528.9 + OX, y: -331.7 + PY, w: 2388.2, h: 663.4 },
  front: { x: -331.7 + FX, y: -1327.0 + GY, w: 663.4, h: 1277.4 },
};

function HDim({ x1, x2, y, from1, from2, label }: { x1: number; x2: number; y: number; from1: number; from2: number; label: string }) {
  const s1 = Math.sign(y - from1) || 1;
  const s2 = Math.sign(y - from2) || 1;
  return (
    <g className="bp-dim">
      <line className="ink" pathLength={1} x1={x1} y1={from1 + s1 * 18} x2={x1} y2={y + s1 * 30} />
      <line className="ink" pathLength={1} x1={x2} y1={from2 + s2 * 18} x2={x2} y2={y + s2 * 30} />
      <line className="ink" pathLength={1} x1={x1} y1={y} x2={x2} y2={y} markerStart="url(#bp-arrow)" markerEnd="url(#bp-arrow)" />
      <text className="bp-dimtext" x={(x1 + x2) / 2} y={y - 18} textAnchor="middle">
        {label}
      </text>
    </g>
  );
}

function VDim({ y1, y2, x, from1, from2, label }: { y1: number; y2: number; x: number; from1: number; from2: number; label: string }) {
  const s1 = Math.sign(x - from1) || 1;
  const s2 = Math.sign(x - from2) || 1;
  const cy = (y1 + y2) / 2;
  return (
    <g className="bp-dim">
      <line className="ink" pathLength={1} x1={from1 + s1 * 18} y1={y1} x2={x + s1 * 30} y2={y1} />
      <line className="ink" pathLength={1} x1={from2 + s2 * 18} y1={y2} x2={x + s2 * 30} y2={y2} />
      <line className="ink" pathLength={1} x1={x} y1={y1} x2={x} y2={y2} markerStart="url(#bp-arrow)" markerEnd="url(#bp-arrow)" />
      <text className="bp-dimtext" x={x - 18} y={cy} textAnchor="middle" transform={`rotate(-90 ${x - 18} ${cy})`}>
        {label}
      </text>
    </g>
  );
}

// The design sequence: the frame is drawn part by part, front to back, each with its balloon.
// g = line-work group file (public/blueprint/frame-<view>-<g>.svg), b = balloon number.
// The drivetrain is drawn after the frame (see `drive`), then the battery pack (TSAC) as a detail (see `tsac`).
const STEPS: { g: number; b: number; name: string }[] = [
  { g: 1, b: 1, name: "Front bulkhead" },
  { g: 2, b: 2, name: "Front hoop" },
  { g: 3, b: 6, name: "Side impact structure" },
  { g: 4, b: 3, name: "Main hoop" },
  { g: 5, b: 4, name: "Main hoop bracing" },
  { g: 6, b: 5, name: "Rear frame" },
];
// bounds of each group in model mm (side: x = X, y = -Z; top: x = X, y = Y), generated with the files
const BOX: Record<string, [number, number, number, number]> = {
  side1: [-524.9, -626.8, 769.1, 472.6], side2: [-6.3, -667.1, 325.6, 514.2], side3: [273.2, -397.5, 734.0, 343.9],
  side4: [975.4, -1322.9, 138.0, 951.2], side5: [1089.0, -1167.8, 469.9, 776.9], side6: [948.0, -397.5, 907.3, 343.9],
  top1: [-524.9, -271.9, 767.0, 543.9], top2: [1.0, -272.1, 311.0, 544.2], top3: [260.6, -327.7, 740.9, 655.4],
  top4: [978.1, -327.7, 135.4, 655.2], top6: [948.0, -327.7, 907.4, 655.4],
};
const groupRect = (view: "side" | "top", g: number) => {
  const b = BOX[`${view}${g}`];
  if (!b) return null;
  const [x, y, w, h] = b;
  return { x: x + OX - 12, y: y + (view === "side" ? GY : PY) - 12, w: w + 24, h: h + 24 };
};

// The drivetrain close-up (desktop): how far each piece moves when the drive is pulled apart, in sheet mm,
// the labels shown while it is apart, and the part of the sheet the camera zooms to.
const EXPLODE: Record<string, [number, number]> = {
  "motor-a": [-200, 0], "motor-b": [-200, 0], sprocket15: [-90, -175], chain: [-30, -265],
  sprocket75: [70, 0], "mount-a": [330, -235], "mount-b": [330, -235],
  diff: [330, 75], "casing-1": [330, 75], "casing-2": [330, 75], "adapter-a": [330, 75], "adapter-b": [330, 75],
};
const DRIVE_LABELS: { at: string; text: string }[] = [
  { at: "motor-a", text: "2 × AGNI 119R motors" },
  { at: "sprocket15", text: "Drive sprocket, 15 teeth" },
  { at: "chain", text: "Roller chain" },
  { at: "sprocket75", text: "Driven sprocket, 75 teeth" },
  { at: "mount-a", text: "Differential supports" },
  { at: "diff", text: "Differential" },
];
const DRIVE_VIEW = "2060 850 1140 700";
const SPIN = 120; // degrees the big sprocket turns while the chain runs
const piece = (id: string) => drivePieces.find((p) => p.id === id)!;

// The accumulator (TSAC) detail (desktop): drawn over a panel on the sheet, since it is shown as a detail
// rather than in place. Plan and end view at real size, box mm; where each view's origin sits on the sheet;
// and the part of the sheet the camera zooms to. How far each piece moves apart, and its labels: lib/tsac.ts.
const TSAC_PLAN: [number, number] = [1469, 608];
const TSAC_END: [number, number] = [2300, 817];
const TSAC_VIEW = "1170 250 1510 930";


// balloon positions in elevation model coordinates: [target X, target Z, balloon X, balloon Z]
const BALLOONS: Record<number, [number, number, number, number]> = {
  1: [-525, 330, -420, 920],
  2: [238, 667, 120, 1180],
  3: [1055, 1000, 640, 1240],
  4: [1325, 850, 1720, 1180],
  5: [1700, 270, 2140, 760],
  6: [600, 390, 430, -190],
};

export default function Blueprint({ landing = false }: { landing?: boolean }) {
  const root = useRef<HTMLElement>(null);
  const [hot, setHot] = useState<number | null>(null);

  useGSAP(
    () => {
      const el0 = root.current!;
      const q = gsap.utils.selector(el0);
      const mm = gsap.matchMedia();

      // the sheet: border, zones, ground and centre lines
      const sheet = (tl: gsap.core.Timeline, at = 0) =>
        tl
          .fromTo(q(".bp-border .ink"), { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 1, stagger: 0.05 }, at)
          .fromTo(q(".bp-zone"), { opacity: 0 }, { opacity: 1, duration: 0.5, stagger: 0.02 }, at + 0.3)
          .fromTo(q(".bp-cl .ink"), { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 1 }, at + 0.4);

      // the design: each part of the frame is drawn in turn, in side view and plan, and gets its balloon
      const T0 = 1;
      const design = (tl: gsap.core.Timeline) => {
        tl.to(q(".bp-head-a .bp-lede"), { opacity: 0, duration: 0.3 }, T0 - 0.3);
        STEPS.forEach((st, i) => {
          const t = T0 + i;
          const side = groupRect("side", st.g);
          const top = groupRect("top", st.g);
          if (side) tl.fromTo(q(`.bp-scan-side-${st.g}`), { attr: { width: 0 } }, { attr: { width: side.w }, duration: 0.8 }, t);
          if (top) tl.fromTo(q(`.bp-scan-top-${st.g}`), { attr: { width: 0 } }, { attr: { width: top.w }, duration: 0.8 }, t + 0.1);
          tl.fromTo(q(`.bp-balloon-${st.b}`), { opacity: 0 }, { opacity: 1, duration: 0.15 }, t + 0.4)
            .fromTo(q(`.bp-balloon-${st.b} .ink`), { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.35 }, t + 0.45)
            .fromTo(q(`.bp-balloon-${st.b} text`), { opacity: 0 }, { opacity: 1, duration: 0.25 }, t + 0.6)
            .fromTo(q(`.bp-part-row-${st.b}`), { opacity: 0.25 }, { opacity: 1, duration: 0.3 }, t + 0.6)
            .fromTo(q(`.bp-step-${i}`), { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.25 }, t);
          if (i < STEPS.length - 1) tl.to(q(`.bp-step-${i}`), { opacity: 0, y: -12, duration: 0.2 }, t + 0.8);
        });
        const tEnd = T0 + STEPS.length;
        tl.to(q(`.bp-step-${STEPS.length - 1}`), { opacity: 0, y: -12, duration: 0.2 }, tEnd - 0.2)
          .fromTo(q(".bp-step-done"), { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.25 }, tEnd)
          // then the whole arrangement: front view, tyres, dimensions, labels, title block
          .fromTo(q(".bp-scan-front"), { attr: { width: 0 } }, { attr: { width: FRAME.front.w + 40 }, duration: 0.9 }, tEnd)
          .fromTo(q(".bp-phantom, .bp-chain"), { opacity: 0 }, { opacity: 1, duration: 0.6 }, tEnd + 0.2)
          .fromTo(q(".bp-dim .ink"), { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.6, stagger: 0.04 }, tEnd + 0.4)
          .fromTo(q(".bp-dimtext, .bp-viewlabel, .bp-note"), { opacity: 0 }, { opacity: 1, duration: 0.4, stagger: 0.04 }, tEnd + 0.7)
          .fromTo(q(".bp-block"), { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.6 }, tEnd + 0.6)
          .fromTo(q(".bp-parts-head"), { opacity: 0 }, { opacity: 1, duration: 0.3 }, T0);
        return tEnd + 1.6;
      };

      // as the landing of a page, the empty sheet draws itself on load and invites a scroll
      if (landing && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        const intro = sheet(gsap.timeline({ defaults: { ease: "power2.out" }, delay: 0.2 }));
        intro.fromTo(q(".bp-hint"), { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.6 }, 0.9);
        // the hint goes as soon as the visitor starts scrolling, and comes back at the very top
        ScrollTrigger.create({
          start: 0,
          end: 40,
          onLeave: () => gsap.to(q(".bp-hint"), { opacity: 0, duration: 0.3, overwrite: true }),
          onEnterBack: () => gsap.to(q(".bp-hint"), { opacity: 1, duration: 0.3, overwrite: true }),
        });
      }
      const draw = (tl: gsap.core.Timeline) => {
        if (!landing) sheet(tl, 0);
        return design(tl);
      };

      // Desktop: zoom into the rear frame, draw the drivetrain piece by piece, pull it apart with labels,
      // put it back, run the chain (sprockets turn at the real 75 : 15 ratio), then zoom back out.
      const drive = (tl: gsap.core.Timeline, t: number) => {
        const svg = q(".bp-sheet")[0];
        const rest = q(".bp-frame, .bp-phantom, .bp-cl, .bp-balloon, .bp-dim, .bp-dimtext, .bp-viewlabel, .bp-note, .bp-parts, .bp-block, .bp-border");
        const order = ["motor-a", "motor-b", "mount-a", "mount-b", "casing-1", "casing-2", "diff", "adapter-a", "adapter-b", "sprocket75", "sprocket15", "chain"];
        tl.to(q(".bp-step-done"), { opacity: 0, y: -12, duration: 0.2 }, t)
          .fromTo(q(".bp-step-drive"), { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.25 }, t + 0.1)
          .fromTo(svg, { attr: { viewBox: `0 0 ${W} ${H}` } }, { attr: { viewBox: DRIVE_VIEW }, duration: 1.2, ease: "power2.inOut" }, t)
          .to(rest, { opacity: 0.18, duration: 0.8 }, t + 0.2);
        order.forEach((id, i) => {
          const r = piece(id).side;
          tl.fromTo(q(`.bp-scan-drive-${id}`), { attr: { width: 0 } }, { attr: { width: r[2] + 60 }, duration: 0.5 }, t + 1.2 + i * 0.16);
        });
        const tApart = t + 3.4;
        drivePieces.forEach((p) => {
          const [dx, dy] = EXPLODE[p.id];
          tl.to(q(`.bp-dp-${p.id}`), { x: dx, y: dy, duration: 0.9, ease: "power2.inOut" }, tApart);
          tl.to(q(`.bp-dp-${p.id}`), { x: 0, y: 0, duration: 0.9, ease: "power2.inOut" }, tApart + 2.4);
        });
        tl.fromTo(q(".bp-dlabel"), { opacity: 0 }, { opacity: 1, duration: 0.4, stagger: 0.08 }, tApart + 0.7)
          .to(q(".bp-dlabel"), { opacity: 0, duration: 0.3 }, tApart + 2.1);
        const tRun = tApart + 3.5;
        const [bx, by] = sprocketCentres.big;
        const [sx, sy] = sprocketCentres.small;
        const travel = (SPIN / 360) * 2 * Math.PI * 151.6; // the chain moves with the big sprocket's pitch circle
        tl.to(q(".bp-dp-chain"), { opacity: 0.25, duration: 0.3 }, tRun)
          .fromTo(q(".bp-chainrun"), { opacity: 0 }, { opacity: 1, duration: 0.3 }, tRun)
          .fromTo(q(".bp-chainrun"), { strokeDashoffset: 0 }, { strokeDashoffset: travel, duration: 2 }, tRun)
          .fromTo(q(".bp-spin-75"), { rotation: 0 }, { rotation: SPIN, svgOrigin: `${bx} ${by}`, duration: 2 }, tRun)
          .fromTo(q(".bp-spin-15"), { rotation: 0 }, { rotation: SPIN * 5, svgOrigin: `${sx} ${sy}`, duration: 2 }, tRun)
          .to(q(".bp-chainrun"), { opacity: 0, duration: 0.3 }, tRun + 2)
          .to(q(".bp-dp-chain"), { opacity: 1, duration: 0.3 }, tRun + 2)
          .to(svg, { attr: { viewBox: `0 0 ${W} ${H}` }, duration: 1.2, ease: "power2.inOut" }, tRun + 2.2)
          .to(rest, { opacity: 1, duration: 0.8 }, tRun + 2.4)
          .to(q(".bp-step-drive"), { opacity: 0, y: -12, duration: 0.2 }, tRun + 3.2);
        return tRun + 3.5;
      };

      // Desktop: a detail of the accumulator. The sheet dims under a panel, the TSAC is drawn in plan piece by
      // piece and in end view, pulled apart with labels, put back, then the camera returns to the full sheet.
      const tsac = (tl: gsap.core.Timeline, t: number) => {
        const svg = q(".bp-sheet")[0];
        const rest = q(".bp-frame, .bp-phantom, .bp-cl, .bp-balloon, .bp-dim, .bp-dimtext, .bp-viewlabel, .bp-note, .bp-parts, .bp-block, .bp-border, .bp-drive");
        tl.fromTo(q(".bp-step-tsac"), { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.25 }, t + 0.1)
          .fromTo(svg, { attr: { viewBox: `0 0 ${W} ${H}` } }, { attr: { viewBox: TSAC_VIEW }, duration: 1.2, ease: "power2.inOut", immediateRender: false }, t)
          .to(rest, { opacity: 0.06, duration: 0.8 }, t + 0.2)
          .fromTo(q(".bp-tsac-back"), { opacity: 0 }, { opacity: 0.94, duration: 0.8 }, t + 0.2)
          .fromTo(q(".bp-tsac-title"), { opacity: 0 }, { opacity: 1, duration: 0.4 }, t + 0.9);
        tsacPieces.forEach((p, i) => {
          tl.fromTo(q(`.bp-scan-tp-${p.id}`), { attr: { width: 0 } }, { attr: { width: p.plan[2] + 40 } , duration: 0.5 }, t + 1.2 + i * 0.13);
        });
        const tEnd = t + 1.2 + tsacPieces.length * 0.13 + 0.2;
        tl.fromTo(q(".bp-scan-tsac-end"), { attr: { height: 0 } }, { attr: { height: 360 }, duration: 0.8 }, tEnd);
        const tApart = tEnd + 1;
        tsacPieces.forEach((p) => {
          const [dx, dy] = TSAC_APART[p.id];
          if (!dx && !dy) return;
          tl.to(q(`.bp-tp-${p.id}`), { x: dx, y: dy, duration: 0.9, ease: "power2.inOut" }, tApart);
          tl.to(q(`.bp-tp-${p.id}`), { x: 0, y: 0, duration: 0.9, ease: "power2.inOut" }, tApart + 2.6);
        });
        tl.fromTo(q(".bp-tlabel"), { opacity: 0 }, { opacity: 1, duration: 0.4, stagger: 0.06 }, tApart + 0.7)
          .to(q(".bp-tview-v"), { opacity: 0, duration: 0.3 }, tApart)
          .to(q(".bp-tlabel"), { opacity: 0, duration: 0.3 }, tApart + 2.3)
          .to(q(".bp-tview-v"), { opacity: 1, duration: 0.3 }, tApart + 3.3);
        const tOut = tApart + 3.7;
        tl.to(q(".bp-tsac-back, .bp-tsac"), { opacity: 0, duration: 0.6 }, tOut)
          .to(svg, { attr: { viewBox: `0 0 ${W} ${H}` }, duration: 1.2, ease: "power2.inOut" }, tOut)
          .to(rest, { opacity: 1, duration: 0.8 }, tOut + 0.3)
          .to(q(".bp-step-tsac"), { opacity: 0, y: -12, duration: 0.2 }, tOut + 1);
        return tOut + 1.3;
      };

      // Desktop: one pinned screen. The drawing draws, then the real car is wiped in over it, in the same frame.
      mm.add("(min-width: 901px) and (prefers-reduced-motion: no-preference)", () => {
        el0.classList.add("is-drawing", "is-pinned");
        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: { trigger: el0, start: "top top", end: "+=950%", pin: true, scrub: 0.6, anticipatePin: 1, invalidateOnRefresh: true },
        });
        const tPhoto = tsac(tl, drive(tl, draw(tl)));
        tl.addLabel("photo", tPhoto)
          .to(q(".bp-step-done"), { opacity: 0, duration: 0.3 }, "photo")
          .fromTo(q(".bp-photo"), { clipPath: "inset(0% 100% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 1.2, ease: "power1.inOut" }, "photo")
          .fromTo(q(".bp-wipe"), { left: "0%", opacity: 1 }, { left: "100%", duration: 1.2, ease: "power1.inOut", immediateRender: false }, "photo")
          .to(q(".bp-wipe"), { opacity: 0, duration: 0.2 }, "photo+=1.15")
          .fromTo(q(".bp-photo .cr-photo img"), { scale: 1.08 }, { scale: 1, duration: 1.6 }, "photo")
          .to(q(".bp-head-a"), { opacity: 0, y: -24, duration: 0.5 }, "photo")
          .fromTo(q(".bp-head-b"), { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.5 }, "photo+=0.4")
          .fromTo(q(".bp-photo .cr-dot"), { scale: 0, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.3, stagger: 0.07, ease: "back.out(2.4)" }, "photo+=1.3")
          .fromTo(q(".bp-photo .cr-lines line"), { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.35, stagger: 0.07 }, "photo+=1.45")
          .fromTo(q(".bp-photo .cr-label"), { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.35, stagger: 0.07 }, "photo+=1.6")
          .to({}, { duration: 0.8 });

        // Autoplay: on the Garage landing, whenever the visitor leaves the page alone for 2 s (on load too) while
        // the drawing still has some way to go, the page scrolls itself through it to the photo. Any wheel, touch,
        // key or click stops it at once and starts the 2 s count again.
        const IDLE = 2000;
        const SPEED = 650; // px per second
        let auto: gsap.core.Tween | null = null;
        let wait = 0;
        const play = () => {
          const st = tl.scrollTrigger;
          if (!st || window.scrollY >= st.end - 5) return;
          const y = { v: window.scrollY };
          auto = gsap.to(y, {
            v: st.end,
            duration: (st.end - window.scrollY) / SPEED,
            ease: "none",
            onUpdate: () => window.scrollTo(0, y.v),
            onComplete: () => (auto = null),
          });
        };
        const nudge = () => {
          auto?.kill();
          auto = null;
          window.clearTimeout(wait);
          wait = window.setTimeout(play, IDLE);
        };
        const INPUT = ["wheel", "touchstart", "touchmove", "keydown", "pointerdown"];
        if (landing) {
          nudge();
          INPUT.forEach((e) => window.addEventListener(e, nudge, { passive: true }));
        }
        const stop = () => {
          auto?.kill();
          window.clearTimeout(wait);
          INPUT.forEach((e) => window.removeEventListener(e, nudge));
        };
        return () => {
          stop();
          el0.classList.remove("is-drawing", "is-pinned");
        };
      });

      // Phones: the Garage hides this section (the chassis panel in Inside Ashwath stands in). Wherever it does
      // show at phone width, the drawing plays by itself once it is on screen.
      mm.add("(max-width: 900px) and (prefers-reduced-motion: no-preference)", () => {
        el0.classList.add("is-drawing");
        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: { trigger: q(".bp-sheet")[0], start: "top 85%", toggleActions: "play none none none" },
        });
        // the drivetrain is drawn in place at the end (the close-up is desktop only)
        tl.fromTo(q(".bp-drive"), { opacity: 0 }, { opacity: 1, duration: 0.6 }, draw(tl) - 1);
        return () => el0.classList.remove("is-drawing");
      });
    },
    { scope: root },
  );

  const on = (n: number) => ({
    onMouseEnter: () => setHot(n),
    onMouseLeave: () => setHot(null),
    onFocus: () => setHot(n),
    onClick: () => setHot(n),
    onBlur: () => setHot(null),
  });

  // zone border
  const cols = 8;
  const rows = 4;
  const m1 = 24;
  const m2 = 110;

  return (
    <section id="ashwath" ref={root} className="bp" aria-labelledby="bp-title">
      <div className="bp-heads wrap">
        <div className="bp-head bp-head-a">
          {landing ? (
            <h1 id="bp-title" className="bp-title">
              <span className="bp-crumb">The Garage</span>
              Ashwath, on paper
            </h1>
          ) : (
            <h2 id="bp-title" className="bp-title">
              Ashwath, on paper
            </h2>
          )}
          <p className="bp-lede">
            Before anything is built, it is designed. Here is Ashwath&apos;s chassis, drawn part by part straight from our
            CAD, in millimetres.
          </p>
        </div>
        <div className="bp-head bp-head-b">
          <h2 className="bp-title">Then we built it.</h2>
          <p className="bp-lede">
            The same frame, finished, in the pit lane at Buddh International Circuit for Supra SAE India 2026.
          </p>
        </div>
        {/* which part is being designed */}
        <div className="bp-steps" aria-hidden="true">
          {STEPS.map((st, i) => (
            <p key={st.name} className={`bp-step bp-step-${i}`}>
              <span>
                Designing, part {i + 1} of {STEPS.length}
              </span>
              <b>{st.name}</b>
            </p>
          ))}
          <p className="bp-step bp-step-drive">
            <span>Inside the rear frame</span>
            <b>Drivetrain</b>
          </p>
          <p className="bp-step bp-step-tsac">
            <span>Detail A</span>
            <b>Accumulator (TSAC)</b>
          </p>
          <p className="bp-step bp-step-done">
            <span>Chassis</span>
            <b>General arrangement</b>
          </p>
        </div>
      </div>

      <div className="bp-box">
      <div className="bp-scroll" tabIndex={0} aria-label="Chassis drawing.">
        <svg className="bp-sheet" viewBox={`0 0 ${W} ${H}`} role="img" aria-labelledby="bp-svg-title bp-svg-desc">
          <title id="bp-svg-title">Ashwath chassis general arrangement</title>
          <desc id="bp-svg-desc">
            Side elevation, plan and front view of the tubular steel space frame, 2380 mm long, 656 mm wide and 1269 mm
            tall, with the main structural parts numbered.
          </desc>
          <defs>
            <marker id="bp-arrow" viewBox="0 0 10 10" refX="10" refY="5" markerWidth="34" markerHeight="34" markerUnits="userSpaceOnUse" orient="auto-start-reverse">
              <path d="M0 1.5 L10 5 L0 8.5 z" fill="currentColor" />
            </marker>
            {STEPS.map((st) =>
              (["side", "top"] as const).map((v) => {
                const r = groupRect(v, st.g);
                return r ? (
                  <clipPath key={`${v}${st.g}`} id={`bp-clip-${v}-${st.g}`}>
                    <rect className={`bp-scan-${v}-${st.g}`} x={r.x} y={r.y} width={r.w} height={r.h} />
                  </clipPath>
                ) : null;
              }),
            )}
            {drivePieces.map((p) => {
              const [x, y, w, h] = p.side;
              return (
                <clipPath key={p.id} id={`bp-clip-drive-${p.id}`}>
                  <rect className={`bp-scan-drive-${p.id}`} x={x - 30} y={y - 30} width={w + 60} height={h + 60} />
                </clipPath>
              );
            })}
            <clipPath id="bp-clip-front">
              <rect className="bp-scan-front" x={FRAME.front.x - 20} y={FRAME.front.y - 20} width={FRAME.front.w + 40} height={FRAME.front.h + 40} />
            </clipPath>
          </defs>

          {/* border with zones */}
          <g className="bp-border">
            <rect className="ink" pathLength={1} x={m1} y={m1} width={W - 2 * m1} height={H - 2 * m1} />
            <rect className="ink bp-strong" pathLength={1} x={m2} y={m2} width={W - 2 * m2} height={H - 2 * m2} />
            {Array.from({ length: cols }, (_, i) => {
              const cw = (W - 2 * m2) / cols;
              const x = m2 + cw * (i + 0.5);
              return (
                <g key={`c${i}`} className="bp-zone">
                  {i > 0 && <line x1={m2 + cw * i} y1={m1} x2={m2 + cw * i} y2={m2} />}
                  {i > 0 && <line x1={m2 + cw * i} y1={H - m2} x2={m2 + cw * i} y2={H - m1} />}
                  <text x={x} y={(m1 + m2) / 2 + 14} textAnchor="middle">
                    {i + 1}
                  </text>
                  <text x={x} y={H - (m1 + m2) / 2 + 14} textAnchor="middle">
                    {i + 1}
                  </text>
                </g>
              );
            })}
            {Array.from({ length: rows }, (_, i) => {
              const rh = (H - 2 * m2) / rows;
              const y = m2 + rh * (i + 0.5);
              return (
                <g key={`r${i}`} className="bp-zone">
                  {i > 0 && <line x1={m1} y1={m2 + rh * i} x2={m2} y2={m2 + rh * i} />}
                  {i > 0 && <line x1={W - m2} y1={m2 + rh * i} x2={W - m1} y2={m2 + rh * i} />}
                  <text x={(m1 + m2) / 2} y={y + 14} textAnchor="middle">
                    {"ABCD"[i]}
                  </text>
                  <text x={W - (m1 + m2) / 2} y={y + 14} textAnchor="middle">
                    {"ABCD"[i]}
                  </text>
                </g>
              );
            })}
          </g>

          {/* ground lines and centre lines */}
          <g className="bp-cl">
            <line className="ink" pathLength={1} x1={el(-760, 0)[0]} y1={GY} x2={el(2120, 0)[0]} y2={GY} />
            <line className="ink" pathLength={1} x1={fr(-560, 0)[0]} y1={GY} x2={fr(560, 0)[0]} y2={GY} />
            <line className="bp-chain" pathLength={1} x1={pl(-640, 0)[0]} y1={PY} x2={pl(1970, 0)[0]} y2={PY} />
            <line className="bp-chain" pathLength={1} x1={FX} y1={GY - 1400} x2={FX} y2={GY + 60} />
          </g>

          {/* phantom tyres, elevation only (axle positions are approximate) */}
          <g className="bp-phantom">
            {[200, 1730].map((X) => {
              const [cx, cy] = el(X, 270);
              return (
                <g key={X}>
                  <circle cx={cx} cy={cy} r={270} />
                  <circle cx={cx} cy={cy} r={165} />
                  <line x1={cx - 40} y1={cy} x2={cx + 40} y2={cy} />
                  <line x1={cx} y1={cy - 40} x2={cx} y2={cy + 40} />
                </g>
              );
            })}
          </g>

          {/* the frame, from CAD */}
          <g className="bp-frame">
            {STEPS.map((st) =>
              (["side", "top"] as const).map((v) =>
                groupRect(v, st.g) ? (
                  <g key={`${v}${st.g}`} clipPath={`url(#bp-clip-${v}-${st.g})`}>
                    <image href={`/blueprint/frame-${v}-${st.g}.svg`} x={FRAME[v].x} y={FRAME[v].y} width={FRAME[v].w} height={FRAME[v].h} />
                  </g>
                ) : null,
              ),
            )}
            <g clipPath="url(#bp-clip-front)">
              <image href="/blueprint/frame-front.svg" x={FRAME.front.x} y={FRAME.front.y} width={FRAME.front.w} height={FRAME.front.h} />
            </g>
          </g>

          {/* the drivetrain, from CAD: side elevation (pieces move apart in the close-up) and plan */}
          <g className="bp-drive">
            {drivePieces.map((p) => {
              const [x, y, w, h] = p.side;
              const img = <image href={`/blueprint/drive-side-${p.id}.svg`} x={x} y={y} width={w} height={h} />;
              const spin = p.id === "sprocket75" ? "bp-spin-75" : p.id === "sprocket15" ? "bp-spin-15" : null;
              return (
                <g key={p.id} className={`bp-dp bp-dp-${p.id}`}>
                  <g clipPath={`url(#bp-clip-drive-${p.id})`}>{spin ? <g className={spin}>{img}</g> : img}</g>
                </g>
              );
            })}
            <path className="bp-chainrun" d={chainPath} />
            {DRIVE_LABELS.map((l) => {
              const [x, y, w] = piece(l.at).side;
              const [dx, dy] = EXPLODE[l.at];
              return (
                <text key={l.at} className="bp-dlabel" x={x + w / 2 + dx} y={y + dy - 18} textAnchor="middle">
                  {l.text}
                </text>
              );
            })}
            {drivePieces.map((p) => {
              const [x, y, w, h] = p.top;
              return <image key={`t${p.id}`} href={`/blueprint/drive-top-${p.id}.svg`} x={x} y={y} width={w} height={h} />;
            })}
          </g>

          {/* dimensions (all from the CAD) */}
          <HDim x1={pl(-525, 0)[0]} x2={pl(1855, 0)[0]} y={PY + 328 + 140} from1={PY + 190} from2={PY + 182} label="2380" />
          <VDim y1={pl(1550, -328)[1]} y2={pl(1550, 328)[1]} x={pl(1855, 0)[0] + 170} from1={pl(1550, 0)[0]} from2={pl(1550, 0)[0]} label="656" />
          <VDim y1={fr(0, 1323)[1]} y2={fr(0, 54)[1]} x={FX + 328 + 130} from1={fr(186, 0)[0]} from2={fr(328, 0)[0]} label="1269" />
          <HDim x1={fr(-186, 0)[0]} x2={fr(186, 0)[0]} y={fr(0, 1323)[1] - 110} from1={fr(0, 1323)[1]} from2={fr(0, 1323)[1]} label="372" />

          {/* view labels */}
          <text className="bp-viewlabel" x={el(665, 0)[0]} y={GY + 150} textAnchor="middle">
            SIDE ELEVATION
          </text>
          <text className="bp-viewlabel" x={pl(665, 0)[0]} y={PY + 328 + 255} textAnchor="middle">
            PLAN
          </text>
          <text className="bp-viewlabel" x={FX} y={GY + 150} textAnchor="middle">
            FRONT VIEW
          </text>
          <text className="bp-note" x={el(-760, 0)[0]} y={GY + 150}>
            Tyres Ø540 shown in phantom, for reference
          </text>

          {/* balloons */}
          {Object.entries(BALLOONS).map(([k, [tx, tz, bx, bz]]) => {
            const n = Number(k);
            const [x1, y1] = el(tx, tz);
            const [x2, y2] = el(bx, bz);
            const r = 46;
            const a = Math.atan2(y1 - y2, x1 - x2);
            return (
              <g key={n} className={`bp-balloon bp-balloon-${n} ${hot === n ? "is-hot" : ""}`} {...on(n)} tabIndex={0} aria-label={blueprintParts[n - 1].name}>
                <line className="ink" pathLength={1} x1={x2 + Math.cos(a) * r} y1={y2 + Math.sin(a) * r} x2={x1} y2={y1} />
                <circle className="bp-dot" cx={x1} cy={y1} r={9} />
                <circle className="ink bp-ring" pathLength={1} cx={x2} cy={y2} r={r} />
                <text x={x2} y={y2 + 17} textAnchor="middle">
                  {n}
                </text>
              </g>
            );
          })}

          {/* parts list */}
          <g transform="translate(4130 300)">
          <g className="bp-parts">
            <g className="bp-parts-head">
              <text className="bp-blockhead" x={0} y={0}>
                PARTS
              </text>
              <line x1={0} y1={30} x2={560} y2={30} className="bp-rule" />
            </g>
            {blueprintParts.map((p, i) => (
              <g key={p.name} className={`bp-part bp-part-row-${i + 1} ${hot === i + 1 ? "is-hot" : ""}`} transform={`translate(0 ${100 + i * 175})`} {...on(i + 1)}>
                <rect className="bp-hit" x={-10} y={-50} width={580} height={160} />
                <circle cx={34} cy={0} r={34} />
                <text className="bp-partnum" x={34} y={14} textAnchor="middle">
                  {i + 1}
                </text>
                <text className="bp-partname" x={96} y={14}>
                  {p.name}
                </text>
                {p.note && (
                  <text className="bp-partnote" x={96} y={74}>
                    {p.note}
                  </text>
                )}
              </g>
            ))}
          </g>

          </g>

          {/* title block */}
          <g transform="translate(3150 1820)">
          <g className="bp-block">
            <rect className="bp-boxline" x={0} y={0} width={1540} height={1020} />
            <image href="/brand/phoenix-logo-220.webp" x={30} y={28} width={110} height={110} />
            <text className="bp-org" x={170} y={78}>
              PHOENIX RACING ELECTRIC
            </text>
            <text className="bp-small" x={170} y={124}>
              SVNIT Surat, Formula Student
            </text>
            <line className="bp-boxline" x1={0} y1={166} x2={1540} y2={166} />
            <text className="bp-name" x={30} y={318}>
              ASHWATH
            </text>
            <text className="bp-small" x={30} y={378}>
              Chassis general arrangement
            </text>
            <line className="bp-boxline" x1={0} y1={420} x2={1540} y2={420} />
            {keyData.map((d, i) => (
              <g key={d.label} transform={`translate(0 ${420 + i * ROW})`}>
                <text className="bp-small" x={30} y={46}>
                  {d.label}
                </text>
                <text className="bp-value" x={480} y={46}>
                  {d.value}
                </text>
                <line className="bp-gridline" x1={0} y1={ROW} x2={1540} y2={ROW} />
              </g>
            ))}
            <line className="bp-gridline" x1={450} y1={420} x2={450} y2={420 + keyData.length * ROW} />
            {/* bottom row */}
            <g transform={`translate(0 ${420 + keyData.length * ROW})`}>
              {[
                ["Event", "Supra SAE India 2026"],
                ["Car", "EV-15"],
                ["Units", "mm"],
              ].map(([k, v], i) => (
                <g key={k} transform={`translate(${[0, 640, 900][i]} 0)`}>
                  <text className="bp-tiny" x={30} y={46}>
                    {k}
                  </text>
                  <text className="bp-value" x={30} y={104}>
                    {v}
                  </text>
                </g>
              ))}
              <line className="bp-gridline" x1={640} y1={0} x2={640} y2={1020 - 420 - keyData.length * ROW} />
              <line className="bp-gridline" x1={900} y1={0} x2={900} y2={1020 - 420 - keyData.length * ROW} />
              <line className="bp-gridline" x1={1110} y1={0} x2={1110} y2={1020 - 420 - keyData.length * ROW} />
              {/* first-angle projection symbol: end view on the left, cone side view on the right, wide end toward the circles */}
              <g transform="translate(1140 20)">
                <text className="bp-tiny" x={0} y={26}>
                  First angle
                </text>
                <g transform="translate(70 80)" className="bp-symbol">
                  <circle cx={0} cy={0} r={34} />
                  <circle cx={0} cy={0} r={16} />
                  <line x1={-46} y1={0} x2={46} y2={0} className="bp-chainline" />
                  <path d="M80 -34 L180 -16 L180 16 L80 34 Z" />
                  <line x1={66} y1={0} x2={194} y2={0} className="bp-chainline" />
                </g>
              </g>
            </g>
          </g>
          </g>

          {/* Detail A: the accumulator (TSAC), from CAD, real size. Desktop close-up only. */}
          <rect className="bp-tsac-back" x={1130} y={220} width={1600} height={1000} style={{ fill: "#0a1f31", stroke: "none", opacity: 0 }} />
          <g className="bp-tsac">
            <defs>
              {tsacPieces.map((p) => {
                const [x, y, w, h] = p.plan;
                return (
                  <clipPath key={p.id} id={`bp-clip-tp-${p.id}`}>
                    <rect className={`bp-scan-tp-${p.id}`} x={x - 20} y={y - 20} width={w + 40} height={h + 40} />
                  </clipPath>
                );
              })}
              <clipPath id="bp-clip-tsac-end">
                <rect className="bp-scan-tsac-end" x={-160} y={-290} width={500} height={360} />
              </clipPath>
            </defs>
            <text className="bp-tview bp-tsac-title" x={1925} y={300} textAnchor="middle">
              DETAIL A: ACCUMULATOR (TSAC)
            </text>
            <g transform={`translate(${TSAC_PLAN[0]} ${TSAC_PLAN[1]})`}>
              {tsacPieces.map((p) => {
                const [x, y, w, h] = p.plan;
                return (
                  <g key={p.id} className={`bp-tp bp-tp-${p.id}`}>
                    <g clipPath={`url(#bp-clip-tp-${p.id})`}>
                      <image href={`/blueprint/tsac-plan-${p.id}.svg`} x={x} y={y} width={w} height={h} />
                    </g>
                  </g>
                );
              })}
              {TSAC_LABELS.map(([id, text, x, y]) => (
                <text key={id} className="bp-dlabel bp-tlabel" x={x} y={y}>
                  {text}
                </text>
              ))}
              <text className="bp-tview bp-tsac-title bp-tview-v" x={181} y={420} textAnchor="middle">
                PLAN
              </text>
            </g>
            <g transform={`translate(${TSAC_END[0]} ${TSAC_END[1]})`}>
              <g clipPath="url(#bp-clip-tsac-end)">
                <image href="/blueprint/tsac-end-modules.svg" x={tsacModulesEnd[0]} y={tsacModulesEnd[1]} width={tsacModulesEnd[2]} height={tsacModulesEnd[3]} />
                {tsacPieces.map((p) => {
                  if (!p.end) return null;
                  const [x, y, w, h] = p.end;
                  return <image key={p.id} href={`/blueprint/tsac-end-${p.id}.svg`} x={x} y={y} width={w} height={h} />;
                })}
              </g>
              <text className="bp-tview bp-tsac-title bp-tview-v" x={92} y={180} textAnchor="middle">
                END VIEW
              </text>
            </g>
          </g>
        </svg>
      </div>
        {landing && (
          <p className="bp-hint" aria-hidden="true">
            Scroll to design
          </p>
        )}
        {/* desktop: the real car takes the drawing's place */}
        <div className="bp-photo">
          <CarPhoto />
        </div>
        <span className="bp-wipe" aria-hidden="true" />
      </div>

      {/* readable version of the key data for small screens and screen readers */}
      <dl className="bp-data wrap">
        {keyData.map((d) => (
          <div key={d.label}>
            <dt>{d.label}</dt>
            <dd>{d.value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
