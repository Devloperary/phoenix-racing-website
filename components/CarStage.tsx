"use client";

// The Garage's car stage: Tadit and every car before it on one screen. Picking a car from the row of
// thumbnails sends a wash of light across the stage from that thumbnail, the car's name runs huge
// behind, and the photo card turns round in 3D to show the car. With reduced motion the car simply changes.
import Image from "next/image";
import { useLayoutEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { earlierCars, tadit } from "@/lib/garage";

type StageCar = {
  name: string;
  year: string;
  kind: string;
  number?: string;
  img: string;
  w: number;
  h: number;
  alt: string;
  isRender?: boolean;
  results?: string[];
  specs?: { k: string; v: string }[];
};

const cars: StageCar[] = [{ ...tadit, kind: tadit.kind, number: tadit.number }, ...earlierCars];

export default function CarStage() {
  const [i, setI] = useState(0);
  const stage = useRef<HTMLElement>(null);
  const flood = useRef<HTMLDivElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const busy = useRef(false);
  const turnIn = useRef(false);

  const car = cars[i];

  const pick = (next: number, from?: HTMLElement | null) => {
    if (next === i || busy.current) return;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const st = stage.current!;
    if (reduce) {
      setI(next);
      return;
    }
    busy.current = true;
    // the wash of light starts at the thumbnail (or the arrow) that was pressed
    const sr = st.getBoundingClientRect();
    const fr = (from ?? st).getBoundingClientRect();
    const x = fr.left + fr.width / 2 - sr.left;
    const y = fr.top + fr.height / 2 - sr.top;
    const r = Math.hypot(Math.max(x, sr.width - x), Math.max(y, sr.height - y));
    const f = flood.current!;
    gsap
      .timeline({ onComplete: () => void (busy.current = false) })
      .set(f, { opacity: 1, clipPath: `circle(0px at ${x}px ${y}px)` })
      .to(f, { clipPath: `circle(${r}px at ${x}px ${y}px)`, duration: 0.9, ease: "power3.inOut" })
      .to(f, { opacity: 0, duration: 0.6, ease: "power1.out" }, 0.55);
    // the card turns away, the car changes while it is edge-on, then it turns back
    const dir = next > i ? 1 : -1;
    gsap.to(card.current, {
      rotateY: -90 * dir,
      duration: 0.38,
      ease: "power2.in",
      onComplete: () => {
        turnIn.current = true;
        gsap.set(card.current, { rotateY: 90 * dir });
        setI(next);
      },
    });
  };

  useLayoutEffect(() => {
    if (!turnIn.current) return;
    turnIn.current = false;
    gsap.to(card.current, { rotateY: 0, duration: 0.6, ease: "power3.out" });
  }, [i]);

  const word = car.name.toUpperCase();

  return (
    <section ref={stage} className="cs" aria-labelledby="cs-title">
      <div className="cs-flood" ref={flood} aria-hidden="true" />

      {/* the name, huge, running behind the car */}
      <div className="cs-word" aria-hidden="true" key={car.name}>
        <span>
          {word} {word} {word} {word}&nbsp;
        </span>
        <span>
          {word} {word} {word} {word}&nbsp;
        </span>
      </div>

      <div className="cs-inner wrap">
        <header className="cs-head">
          <h2 id="cs-title">Before Ashwath</h2>
          <p>
            {String(i + 1).padStart(2, "0")} / {String(cars.length).padStart(2, "0")}
          </p>
        </header>

        <div className="cs-car">
          <div className="cs-card" ref={card}>
            <Image
              key={car.img}
              src={car.img}
              alt={car.alt}
              width={car.w}
              height={car.h}
              sizes="(max-width: 900px) 92vw, 52vw"
            />
            {car.isRender && <span className="cs-render">Render</span>}
          </div>
        </div>

        <div className="cs-info" aria-live="polite">
          <p className="cs-year">{car.year}</p>
          <h3 className="cs-name">
            {car.name}
            {car.number && <small>No. {car.number}</small>}
          </h3>
          <p className="cs-kind">{car.kind}</p>
          {car.specs ? (
            <dl className="cs-specs">
              {car.specs.slice(0, 6).map((s) => (
                <div key={s.k}>
                  <dt>{s.k}</dt>
                  <dd>{s.v}</dd>
                </div>
              ))}
            </dl>
          ) : (
            car.results && (
              <ul className="cs-results">
                {car.results.map((r) => (
                  <li key={r}>{r}</li>
                ))}
              </ul>
            )
          )}
        </div>

        <div className="cs-pick">
          <button
            type="button"
            className="cs-arrow"
            aria-label="Previous car"
            onClick={(e) => pick((i - 1 + cars.length) % cars.length, e.currentTarget)}
          >
            <ChevronLeft size={20} aria-hidden="true" />
          </button>
          <p className="cs-count" aria-hidden="true">
            {String(i + 1).padStart(2, "0")} / {String(cars.length).padStart(2, "0")}
          </p>
          <ul className="cs-swatches" aria-label="Pick a car">
            {cars.map((c, n) => (
              <li key={c.name + c.year}>
                <button
                  type="button"
                  aria-pressed={n === i}
                  aria-label={`${c.name}, ${c.year}`}
                  onClick={(e) => pick(n, e.currentTarget.querySelector(".cs-thumb") as HTMLElement)}
                >
                  <span className="cs-thumb">
                    <Image src={c.img} alt="" width={96} height={64} sizes="96px" />
                  </span>
                  <span className="cs-sy">{c.year}</span>
                </button>
              </li>
            ))}
          </ul>
          <button
            type="button"
            className="cs-arrow"
            aria-label="Next car"
            onClick={(e) => pick((i + 1) % cars.length, e.currentTarget)}
          >
            <ChevronRight size={20} aria-hidden="true" />
          </button>
        </div>
      </div>
    </section>
  );
}
