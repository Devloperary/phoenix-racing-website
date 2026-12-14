"use client";

// "Inside Ashwath": (phones only: the chassis drawing first, standing in for the big blueprint), then the
// drivetrain and the battery pack (TSAC) side by side, each in plan straight from the
// team's CAD, with its details underneath. Each drawing plays by itself once it is on screen: it draws piece
// by piece, then comes apart with labels and stays apart. Phones: the two stack. Reduced motion: shown apart.
import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { drivePieces } from "@/lib/drivetrain";
import { TSAC_APART, TSAC_LABELS, tsacCells, tsacPieces } from "@/lib/tsac";

gsap.registerPlugin(useGSAP, ScrollTrigger);

// Drivetrain, exploded along its shafts (sheet y), 70 mm per step.
// Motor stack: motor, 15-tooth sprocket, motor. Axle stack: supports, adapters, casings, differential, 75-tooth sprocket.
const STEP = 70;
const DRIVE_APART: Record<string, number> = {
  "motor-a": -230, sprocket15: 0, "motor-b": 230, chain: 0,
  "mount-b": -4 * STEP, "adapter-a": -3 * STEP, "casing-1": -2 * STEP, diff: -STEP, sprocket75: 0,
  "casing-2": STEP, "adapter-b": 2 * STEP, "mount-a": 3 * STEP,
};
const LEFT = new Set(["motor-a", "motor-b", "sprocket15"]); // labels: motor stack left, axle stack right
const DRIVE_VIEW = { x: 1760, y: 1750, w: 1620, h: 960 };
const TSAC_VIEW = { x: -290, y: -360, w: 1000, h: 1010 };

// Chassis (phones): side elevation above plan, from the same CAD line work as the blueprint, in model mm.
const FRAME_SIDE = { x: -528.9, y: -1326.9, w: 2388.2, h: 1277.3 };
const FRAME_TOP = { x: -528.9, y: -331.7, w: 2388.2, h: 663.4 };
const TOP_DY = 462; // plan drawn below the elevation
const CHASSIS_VIEW = { x: -620, y: -1440, w: 2570, h: 2420 };
const CHASSIS_FACTS = [
  ["AISI 1080", "Steel tube"],
  ["2380 mm", "Length"],
  ["~45 kg", "Frame mass"],
];

const DRIVE_FACTS = [
  ["2 × 119R", "AGNI motors"],
  ["15 : 75", "Sprockets"],
  ["5 : 1", "Final drive"],
];
const TSAC_FACTS = [
  [String(tsacCells), "21700 cells"],
  ["4 × 80", "Modules"],
  ["Orion BMS 2", "BMS"],
];

export default function InsideAshwath() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const q = gsap.utils.selector(root);
      const mm = gsap.matchMedia();

      // one panel: draw each piece (a clip rect grows over it), then move the pieces apart and show the labels
      const panel = (
        sel: string,
        pieces: { id: string; w: number; h: number }[],
        to: (id: string) => { x: number; y: number },
        scan: "width" | "height",
      ) => {
        const tl = gsap.timeline({
          defaults: { ease: "power1.out" },
          scrollTrigger: { trigger: q(sel)[0], start: "top 75%", toggleActions: "play none none none" },
        });
        pieces.forEach((p, i) => {
          tl.fromTo(q(`${sel} .ix-scan-${p.id}`), { attr: { [scan]: 0 } }, { attr: { [scan]: (scan === "width" ? p.w : p.h) + 60 }, duration: 0.5 }, i * 0.12);
        });
        const t = pieces.length * 0.12 + 0.6;
        pieces.forEach((p) => tl.to(q(`${sel} .ix-p-${p.id}`), { ...to(p.id), duration: 1.1, ease: "power2.inOut" }, t));
        tl.fromTo(q(`${sel} .ix-label`), { opacity: 0 }, { opacity: 1, duration: 0.4, stagger: 0.05 }, t + 0.7);
      };

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        // chassis (phones): elevation then plan draw left to right, then the view labels
        gsap
          .timeline({ scrollTrigger: { trigger: q(".ix-chassis")[0], start: "top 75%", toggleActions: "play none none none" } })
          .fromTo(q(".ix-scan-frame-side"), { attr: { width: 0 } }, { attr: { width: FRAME_SIDE.w + 40 }, duration: 1.4, ease: "power1.inOut" })
          .fromTo(q(".ix-scan-frame-top"), { attr: { width: 0 } }, { attr: { width: FRAME_TOP.w + 40 }, duration: 1.2, ease: "power1.inOut" }, "-=0.6")
          .fromTo(q(".ix-chassis .ix-label"), { opacity: 0 }, { opacity: 1, duration: 0.4, stagger: 0.1 });
        panel(".ix-drive", drivePieces.map((p) => ({ id: p.id, w: p.top[2], h: p.top[3] })), (id) => ({ x: 0, y: DRIVE_APART[id] }), "height");
        panel(".ix-tsac", tsacPieces.map((p) => ({ id: p.id, w: p.plan[2], h: p.plan[3] })), (id) => ({ x: TSAC_APART[id][0], y: TSAC_APART[id][1] }), "width");
      });

      // reduced motion: shown apart and labelled, nothing moves
      mm.add("(prefers-reduced-motion: reduce)", () => {
        drivePieces.forEach((p) => gsap.set(q(`.ix-drive .ix-p-${p.id}`), { y: DRIVE_APART[p.id] }));
        tsacPieces.forEach((p) => gsap.set(q(`.ix-tsac .ix-p-${p.id}`), { x: TSAC_APART[p.id][0], y: TSAC_APART[p.id][1] }));
        gsap.set(q(".ix-label"), { opacity: 1 });
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section ref={root} className="ia" aria-labelledby="ia-title">
      <div className="wrap">
        <header className="ia-head">
          <p className="ia-kicker">Inside Ashwath</p>
          <h2 id="ia-title">What makes it go, taken apart</h2>
        </header>

        <div className="ia-grid">
          <figure className="ia-panel ix-chassis">
            <svg
              className="ia-sheet"
              viewBox={`${CHASSIS_VIEW.x} ${CHASSIS_VIEW.y} ${CHASSIS_VIEW.w} ${CHASSIS_VIEW.h}`}
              role="img"
              aria-label="Ashwath's tubular space frame from the team's CAD: side elevation above, plan below."
            >
              <defs>
                <clipPath id="ix-clip-frame-side">
                  <rect className="ix-scan-frame-side" x={FRAME_SIDE.x - 20} y={FRAME_SIDE.y - 20} width={FRAME_SIDE.w + 40} height={FRAME_SIDE.h + 40} />
                </clipPath>
                <clipPath id="ix-clip-frame-top">
                  <rect className="ix-scan-frame-top" x={FRAME_TOP.x - 20} y={FRAME_TOP.y + TOP_DY - 20} width={FRAME_TOP.w + 40} height={FRAME_TOP.h + 40} />
                </clipPath>
              </defs>
              <line className="ia-cl" x1={CHASSIS_VIEW.x + 40} y1={-50} x2={CHASSIS_VIEW.x + CHASSIS_VIEW.w - 40} y2={-50} />
              <g clipPath="url(#ix-clip-frame-side)">
                <image href="/blueprint/frame-side.svg" x={FRAME_SIDE.x} y={FRAME_SIDE.y} width={FRAME_SIDE.w} height={FRAME_SIDE.h} />
              </g>
              <g clipPath="url(#ix-clip-frame-top)">
                <image href="/blueprint/frame-top.svg" x={FRAME_TOP.x} y={FRAME_TOP.y + TOP_DY} width={FRAME_TOP.w} height={FRAME_TOP.h} />
              </g>
              <text className="ix-label ix-view" x={665} y={60} textAnchor="middle">Side elevation</text>
              <text className="ix-label ix-view" x={665} y={FRAME_TOP.y + TOP_DY + FRAME_TOP.h + 110} textAnchor="middle">Plan</text>
            </svg>
            <figcaption className="ia-cap">
              <h3>Chassis</h3>
              <p>
                A tubular steel space frame: front and main roll hoops, a side impact structure and a rear frame for the
                drivetrain, all designed in CAD by the team.
              </p>
              <dl className="ia-facts">
                {CHASSIS_FACTS.map(([v, k]) => (
                  <div key={k}>
                    <dt>{k}</dt>
                    <dd>{v}</dd>
                  </div>
                ))}
              </dl>
            </figcaption>
          </figure>

          <figure className="ia-panel ix-drive">
            <svg
              className="ia-sheet"
              viewBox={`${DRIVE_VIEW.x} ${DRIVE_VIEW.y} ${DRIVE_VIEW.w} ${DRIVE_VIEW.h}`}
              role="img"
              aria-label="Plan view of Ashwath's drivetrain taken apart along its shafts: two motors either side of the 15-tooth drive sprocket, the roller chain, and the differential stack with the 75-tooth sprocket, casings, axle adapters and supports."
            >
              <defs>
                {drivePieces.map((p) => {
                  const [x, y, w, h] = p.top;
                  return (
                    <clipPath key={p.id} id={`ix-clip-d-${p.id}`}>
                      <rect className={`ix-scan-${p.id}`} x={x - 30} y={y - 30} width={w + 60} height={h + 60} />
                    </clipPath>
                  );
                })}
              </defs>
              {/* shaft centre lines */}
              <line className="ia-cl" x1={2403} y1={DRIVE_VIEW.y + 40} x2={2403} y2={DRIVE_VIEW.y + DRIVE_VIEW.h - 40} />
              <line className="ia-cl" x1={2630} y1={DRIVE_VIEW.y + 40} x2={2630} y2={DRIVE_VIEW.y + DRIVE_VIEW.h - 40} />
              {drivePieces.map((p) => {
                const [x, y, w, h] = p.top;
                const left = LEFT.has(p.id);
                const ly = y + h / 2;
                return (
                  <g key={p.id} className={`ix-p-${p.id}`}>
                    <g clipPath={`url(#ix-clip-d-${p.id})`}>
                      <image href={`/blueprint/drive-top-${p.id}.svg`} x={x} y={y} width={w} height={h} />
                    </g>
                    {p.id !== "chain" && (
                      <g className="ix-label">
                        <line x1={left ? x - 10 : x + w + 10} y1={ly} x2={left ? 2250 : 2880} y2={ly} />
                        <text x={left ? 2240 : 2890} y={ly + 10} textAnchor={left ? "end" : "start"}>
                          {p.name}
                        </text>
                      </g>
                    )}
                  </g>
                );
              })}
            </svg>
            <figcaption className="ia-cap">
              <h3>Drivetrain</h3>
              <p>
                Two AGNI 119R motors turn a 15-tooth sprocket. A roller chain carries the drive to a 75-tooth sprocket on
                the differential, which sends it out to the rear wheels.
              </p>
              <dl className="ia-facts">
                {DRIVE_FACTS.map(([v, k]) => (
                  <div key={k}>
                    <dt>{k}</dt>
                    <dd>{v}</dd>
                  </div>
                ))}
              </dl>
            </figcaption>
          </figure>

          <figure className="ia-panel ix-tsac">
            <svg
              className="ia-sheet"
              viewBox={`${TSAC_VIEW.x} ${TSAC_VIEW.y} ${TSAC_VIEW.w} ${TSAC_VIEW.h}`}
              role="img"
              aria-label="Plan view of Ashwath's accumulator taken apart: four cell modules, the Orion BMS between them, and the HV bay with the contactors, fuse, precharge resistor, insulation monitor, PCB and HV connector."
            >
              <defs>
                {tsacPieces.map((p) => {
                  const [x, y, w, h] = p.plan;
                  return (
                    <clipPath key={p.id} id={`ix-clip-t-${p.id}`}>
                      <rect className={`ix-scan-${p.id}`} x={x - 20} y={y - 20} width={w + 40} height={h + 40} />
                    </clipPath>
                  );
                })}
              </defs>
              {tsacPieces.map((p) => {
                const [x, y, w, h] = p.plan;
                return (
                  <g key={p.id} className={`ix-p-${p.id}`}>
                    <g clipPath={`url(#ix-clip-t-${p.id})`}>
                      <image href={`/blueprint/tsac-plan-${p.id}.svg`} x={x} y={y} width={w} height={h} />
                    </g>
                  </g>
                );
              })}
              {TSAC_LABELS.map(([id, text, x, y]) => (
                <text key={id} className="ix-label ix-label-t" x={x} y={y}>
                  {text}
                </text>
              ))}
            </svg>
            <figcaption className="ia-cap">
              <h3>Battery pack (TSAC)</h3>
              <p>
                {tsacCells} cylindrical cells in four modules, watched by an Orion BMS 2. The contactors, fuse, precharge
                resistor and insulation monitor sit in their own bay beside them.
              </p>
              <dl className="ia-facts">
                {TSAC_FACTS.map(([v, k]) => (
                  <div key={k}>
                    <dt>{k}</dt>
                    <dd>{v}</dd>
                  </div>
                ))}
              </dl>
            </figcaption>
          </figure>
        </div>
        <p className="ia-note">Every line in these drawings comes from our CAD, in millimetres.</p>
      </div>
    </section>
  );
}
