"use client";

// A 3D scene that plays as you scroll: the car and the battery pack on the Ashwath page, and the turning car that opens
// the Garage. The page loader waits for it; until it is ready (or where 3D can't run) a still picture stands in.
// The words stay in place while the camera rests on a stop, and drift apart as you scroll on.
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { parts } from "@/lib/loading";
import type { Story3D as Story } from "@/lib/story3d";

const VIEWS = [
  ["front", "Front"],
  ["side", "Side"],
  ["back", "Back"],
  ["top", "Top"],
];
const SCENES = {
  "car-3d": () => import("./car").then((m) => m.car),
  "garage-3d": () => import("./car").then((m) => m.turningCar),
  "tsac-3d": () => import("./tsac").then((m) => m.tsac),
};

function can3D() {
  const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
  if (saveData) return false;
  const gl = document.createElement("canvas").getContext("webgl2");
  gl?.getExtension("WEBGL_lose_context")?.loseContext();
  return !!gl;
}

/** Text split into words that arrive and leave one after another; `i` is each one's place in the queue (0 .. 1). */
function Words({ children }: { children: string }) {
  const words = children.split(" ");
  return words.map((w, i) => (
    <span key={i}>
      <span className="s3d-w fx" style={{ "--i": (i / words.length).toFixed(2) } as CSSProperties}>
        {w}
      </span>{" "}
    </span>
  ));
}

/** `opening`: the scene is the top of the page, and this is what stands over its first stop. */
export default function Story3D({ story, opening }: { story: Story; opening?: ReactNode }) {
  const root = useRef<HTMLElement>(null);
  const [state, setState] = useState<"waiting" | "ready" | "flat">("waiting");
  const last = story.stops.length - 1;

  // ---- the scene itself
  useEffect(() => {
    const el = root.current!;
    const note = el.querySelector<HTMLElement>(".s3d-loading b")!;
    let stop: (() => void) | undefined;
    let gone = false;
    const progress = (v: number) => {
      if (gone) return;
      parts.set(story.id, v);
      note.textContent = `${Math.floor(v * 100)}%`;
    };
    const flat = (e?: unknown) => {
      if (e) console.error("3D scene:", e);
      stop?.();
      stop = undefined;
      progress(1); // nothing more to wait for
      if (!gone) setState("flat");
    };
    const ready = () => {
      progress(1);
      setState("ready");
    };
    (async () => {
      if (!can3D()) return flat();
      try {
        const [{ mountStage }, def] = await Promise.all([import("./stage"), SCENES[story.id]()]);
        if (!gone) stop = mountStage(el, def, { progress, ready, fail: flat });
      } catch (err) {
        flat(err);
      }
    })();
    return () => {
      gone = true;
      parts.delete(story.id);
      stop?.();
    };
  }, [story]);

  // ---- the words: how far each stop's text has arrived (--in) and gone (--out)
  useEffect(() => {
    if (!last || state === "flat") return;
    const el = root.current!;
    const stops = [...el.querySelectorAll<HTMLElement>(".s3d-stop")];
    const wrote: string[] = [];
    const at = () => {
      const r = el.getBoundingClientRect();
      return Math.min(1, Math.max(0, -r.top / Math.max(1, r.height - innerHeight))) * last;
    };
    const ramp = (a: number, b: number, x: number) => Math.min(1, Math.max(0, (x - a) / (b - a)));
    let u = at();
    let raf = 0;
    let before = 0;
    const write = () =>
      stops.forEach((s, i) => {
        const came = i ? ramp(i - 0.2, i, u) : 1;
        const went = i < last ? ramp(i + 0.42, i + 0.76, u) : 0;
        const now = `${came.toFixed(3)} ${went.toFixed(3)}`;
        if (now === wrote[i]) return;
        wrote[i] = now;
        s.style.setProperty("--in", came.toFixed(3));
        s.style.setProperty("--out", went.toFixed(3));
        s.classList.toggle("is-moving", (came > 0 && came < 1) || (went > 0 && went < 1));
        s.classList.toggle("is-off", came === 0 || went === 1);
      });
    const frame = (now: number) => {
      const dt = Math.min(0.05, Math.max(0, (now - before) / 1000));
      before = now;
      const goal = at();
      u += (goal - u) * (Math.abs(goal - u) > 1.4 ? 1 : 1 - Math.exp(-dt * 12));
      if (Math.abs(goal - u) < 0.001) u = goal;
      write();
      raf = u === goal ? 0 : requestAnimationFrame(frame);
    };
    const go = () => {
      if (raf) return;
      before = performance.now();
      raf = requestAnimationFrame(frame);
    };
    write();
    addEventListener("scroll", go, { passive: true });
    addEventListener("resize", go);
    return () => {
      cancelAnimationFrame(raf);
      removeEventListener("scroll", go);
      removeEventListener("resize", go);
      for (const s of stops) {
        s.removeAttribute("style");
        s.classList.remove("is-moving", "is-off");
      }
    };
  }, [last, state]);

  return (
    <section
      ref={root}
      id={story.id}
      data-loading={story.loading}
      className={`s3d is-${state}${opening ? " s3d-opening" : ""}`}
      style={{ "--last": last } as CSSProperties}
      aria-labelledby={`${story.id}-t`}
    >
      <div className="s3d-stage" role="img" aria-label={story.alt}>
        {/* a plain picture: phones get their own crop, and both files are small already */}
        <picture>
          <source media="(max-aspect-ratio: 105/100)" srcSet={story.poster.tall} />
          <img className="s3d-poster" src={story.poster.wide} alt="" width={1600} height={900} loading={opening ? "eager" : "lazy"} fetchPriority={opening ? "high" : undefined} />
        </picture>
        <div className="s3d-canvas" />
        <p className="s3d-loading">
          {story.loading} <b>0%</b>
        </p>
        <div className="s3d-labels" aria-hidden="true" />
      </div>
      <div className="s3d-page">
        {/* where a link to a stop lands: once the camera has come to rest there (see `lag` in stage.ts) */}
        {story.stops.map((s, i) => i > 0 && <span key={s.title} id={`${story.id}-${i}`} className="s3d-anchor" style={{ "--n": i < last ? i + 0.24 : i } as CSSProperties} />)}
        <div className="s3d-words">
          {story.stops.map((s, i) => {
            const H = i ? "h3" : "h2";
            if (!i && opening)
              return (
                <div key={s.title} className="s3d-stop s3d-open">
                  {opening}
                </div>
              );
            return (
              <div key={s.title} className={`s3d-stop${i === last ? " s3d-end" : ""}`}>
                <div className="s3d-t">
                  {/* under an opening the page's h1 comes right before, so these count as level 2 */}
                  <H id={i ? undefined : `${story.id}-t`} aria-level={opening ? 2 : undefined}>
                    <Words>{s.title}</Words>
                  </H>
                  {s.text && (
                    <p>
                      <Words>{s.text}</Words>
                    </p>
                  )}
                  {s.steps && (
                    <ol>
                      {s.steps.map((t, n) => (
                        <li key={t} data-step={n + 1} className="fx" style={{ "--i": 0.3 * (n + 1) } as CSSProperties}>
                          {t}
                        </li>
                      ))}
                    </ol>
                  )}
                  {i === 0 && story.hint && <p className="s3d-hint fx">{story.hint}</p>}
                  {i === 0 && story.skip && (
                    <a className="s3d-skip fx" href={story.skip.href}>
                      {story.skip.label}
                    </a>
                  )}
                </div>
                {i === last && (
                  <div className="s3d-bar fx">
                    <div role="group" aria-label="What to show">
                      {story.modes.map((m, n) => (
                        <button key={m.id} type="button" data-mode={m.id} aria-pressed={n === 0}>
                          {m.label}
                        </button>
                      ))}
                    </div>
                    <div role="group" aria-label="Look from">
                      {VIEWS.map(([id, label]) => (
                        <button key={id} type="button" data-view={id}>
                          {label}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
          {last > 0 && <button type="button" className="s3d-play" data-play aria-label="Pause the tour" />}
        </div>
      </div>
    </section>
  );
}
