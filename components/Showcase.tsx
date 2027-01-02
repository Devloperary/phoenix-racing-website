"use client";

// A details card and a deck of photos that deals itself one photo at a time.
// The photo carries its own controls: progress bars across the top (one per photo, the current one fills
// while it waits), and the caption with previous / pause / next along the bottom. Swipe on touch screens.
// Desktop: card and deck side by side, the next photos peek out behind. Phones: photo and card join into one panel.
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import Image from "next/image";

export type Card = { src: string; w: number; h: number; alt: string };

const WAIT = 4500; // ms per photo
const MOTION = "(prefers-reduced-motion: reduce)";
const reducedMotion = () => matchMedia(MOTION).matches;
const subscribeMotion = (change: () => void) => {
  const q = matchMedia(MOTION);
  q.addEventListener("change", change);
  return () => q.removeEventListener("change", change);
};

export default function Showcase({
  id,
  children,
  photos,
  flip = false,
}: {
  id: string;
  children: React.ReactNode;
  photos: Card[];
  flip?: boolean;
}) {
  const [front, setFront] = useState(0);
  const [over, setOver] = useState(false); // mouse over the deck
  const [focused, setFocused] = useState(false); // keyboard on the deck's buttons
  const [stopped, setStopped] = useState(false); // pause button
  const still = useSyncExternalStore(subscribeMotion, reducedMotion, () => false); // reduced motion
  const touch = useRef<number | null>(null);
  const n = photos.length;
  const running = !over && !focused && !stopped && !still;

  const go = (step: number) => setFront((f) => (f + step + n) % n);

  // deal the next photo; any manual move restarts the wait
  useEffect(() => {
    if (!running) return;
    const t = setTimeout(() => go(1), WAIT);
    return () => clearTimeout(t);
  }, [running, front]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <section className={`show wrap${flip ? " show-flip" : ""}`} aria-labelledby={id}>
      <div className="show-card">{children}</div>
      <div
        className="show-deck"
        onMouseEnter={() => setOver(true)}
        onMouseLeave={() => setOver(false)}
        onFocus={(e) => e.target.matches(":focus-visible") && setFocused(true)}
        onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setFocused(false)}
      >
        <div
          className="show-stack"
          onTouchStart={(e) => (touch.current = e.touches[0].clientX)}
          onTouchEnd={(e) => {
            if (touch.current === null) return;
            const dx = e.changedTouches[0].clientX - touch.current;
            touch.current = null;
            if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1);
          }}
        >
          {photos.map((p, i) => {
            const pos = (i - front + n) % n; // 0 is the photo on top
            return (
              <span key={p.src} className="show-photo" data-pos={Math.min(pos, 3)} style={{ zIndex: n - pos }} aria-hidden={pos !== 0}>
                <Image src={p.src} alt={p.alt} width={p.w} height={p.h} sizes="(max-width: 900px) 100vw, 50vw" />
              </span>
            );
          })}

          <div className="show-bars" aria-hidden="true">
            {photos.map((p, i) => (
              <span key={i === front ? `${p.src}-${front}` : p.src} className={i < front ? "is-done" : i === front ? "is-on" : ""}>
                <i style={{ animationDuration: `${WAIT}ms`, animationPlayState: running ? "running" : "paused" }} />
              </span>
            ))}
          </div>

          <div className="show-ui">
            {/* screen readers hear a new caption when someone moves the deck, not each time it moves by itself */}
            <p className="show-cap" aria-live={running ? "off" : "polite"}>
              <b>
                {String(front + 1).padStart(2, "0")}
                <span> / {String(n).padStart(2, "0")}</span>
              </b>
              {photos[front].alt}
            </p>
            <div className="show-ctrl">
              <button type="button" onClick={() => go(-1)} aria-label="Previous photo">
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" /></svg>
              </button>
              {!still && (
                <button type="button" onClick={() => setStopped(!stopped)} aria-label={stopped ? "Play photos" : "Pause photos"} aria-pressed={stopped}>
                  {stopped ? (
                    <svg viewBox="0 0 24 24" aria-hidden="true"><path className="fill" d="M8 5.5v13l10.5-6.5z" /></svg>
                  ) : (
                    <svg viewBox="0 0 24 24" aria-hidden="true"><path className="fill" d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z" /></svg>
                  )}
                </button>
              )}
              <button type="button" onClick={() => go(1)} aria-label="Next photo">
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7" /></svg>
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
