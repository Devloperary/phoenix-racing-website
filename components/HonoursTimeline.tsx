"use client";

// Honours: first the podium (every top-three finish, set large), then the whole record in chapters, oldest
// first. Each chapter has a header that stays in view while its results pass (beside them on desktop, on top
// on phones). Placings get a badge. Rows rise in once as they reach the screen.
import { useRef } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import type { Result } from "@/lib/pages";

gsap.registerPlugin(useGSAP, ScrollTrigger);

const CHAPTERS = [
  { name: "The Baja years", from: 2005, to: 2010, line: "Off-road cars, India and the USA" },
  { name: "Supra and Baja", from: 2011, to: 2016, line: "Our first Formula Student events" },
  { name: "Go-karts", from: 2017, to: 2020, line: "Championships, then the first electric kart" },
  { name: "Formula Student, electric", from: 2021, to: 2100, line: "Tadit, then Ashwath" },
];
const first = (year: string) => parseInt(year, 10);
const podium = (big?: string) => !!big && /^(1st|2nd|3rd)$/.test(big);

export default function HonoursTimeline({ results }: { results: Result[] }) {
  const root = useRef<HTMLDivElement>(null);
  const items = [...results].reverse(); // oldest first
  const wins = results.filter((r) => podium(r.big));
  // a chapter's year range from its results, e.g. "2015–16" ends in 2016
  const last = (year: string) => {
    const end = year.split("–").pop()!;
    return parseInt(end.length === 2 ? year.slice(0, 2) + end : end, 10);
  };
  const span = (list: Result[]) => {
    const lo = Math.min(...list.map((r) => first(r.year)));
    const hi = Math.max(...list.map((r) => last(r.year)));
    return lo === hi ? String(lo) : `${lo}–${hi}`;
  };

  useGSAP(
    () => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      ScrollTrigger.batch(".hn-row, .hn-win", {
        start: "top 88%",
        once: true,
        onEnter: (els) => gsap.fromTo(els, { opacity: 0, y: 28 }, { opacity: 1, y: 0, duration: 0.6, stagger: 0.07, ease: "power2.out" }),
      });
    },
    { scope: root },
  );

  return (
    <div ref={root} className="hn">
      {/* the podium */}
      <div className="wrap">
        <h3 className="hn-sub">On the podium</h3>
        <ol className="hn-wins">
          {wins.map((r) => (
            <li key={`${r.year}-${r.event}`} className={`hn-win${r.big === "1st" ? " is-first" : ""}`}>
              <b className="hn-place">{r.big}</b>
              <span className="hn-win-event">{r.event}</span>
              <span className="hn-win-year">
                {r.year}
                {r.car ? `, ${r.car.split(",")[0]}` : ""}
              </span>
            </li>
          ))}
        </ol>
      </div>

      {/* every result, chapter by chapter */}
      <div className="wrap hn-book">
        {CHAPTERS.map((c, ci) => {
          const list = items.filter((r) => first(r.year) >= c.from && first(r.year) <= c.to);
          if (!list.length) return null;
          return (
            <section key={c.name} className="hn-ch" aria-labelledby={`hn-ch-${ci}`}>
              <header className="hn-ch-head">
                <p className="hn-ch-years">{span(list)}</p>
                <h3 id={`hn-ch-${ci}`}>{c.name}</h3>
                <p className="hn-ch-line">{c.line}</p>
              </header>
              <ol className="hn-rows">
                {list.map((r) => (
                  <li key={`${r.year}-${r.event}-${r.car ?? ""}`} className={`hn-row${podium(r.big) ? " is-podium" : ""}`}>
                    <p className="hn-year">{r.year}</p>
                    <div className="hn-body">
                      <h4>{r.event}</h4>
                      {r.car && <p className="hn-car">{r.car}</p>}
                      {r.marks.length > 0 && (
                        <ul>
                          {r.marks.map((m) => (
                            <li key={m}>{m}</li>
                          ))}
                        </ul>
                      )}
                      {r.photos && (
                        <div className={`hn-photos n${r.photos.length}`}>
                          {r.photos.map((p, pi) => (
                            <figure key={p.src}>
                              <Image
                                src={p.src}
                                alt={p.alt}
                                width={p.w}
                                height={p.h}
                                sizes={pi === 0 ? "(max-width: 900px) 92vw, 520px" : "(max-width: 900px) 46vw, 260px"}
                                style={{ objectPosition: p.pos }}
                              />
                            </figure>
                          ))}
                        </div>
                      )}
                    </div>
                    {r.big && <b className="hn-badge">{r.big}</b>}
                  </li>
                ))}
              </ol>
            </section>
          );
        })}
      </div>
    </div>
  );
}
