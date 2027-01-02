"use client";

// The loading screen of every page but the front one: the crest fills up as the photos, fonts and 3D scenes really
// arrive, then the screen lifts. Photos further down shimmer until they are in.
import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { lock, parts, unlock } from "@/lib/loading";

// never keep anyone waiting longer than this; what is late goes on loading behind its still picture
const MAX = 6000;
const MAX_3D = 15000;
/** once the first 3D scene is ready, how much longer the ones below it may take */
const MAX_REST = 5000;
/** when a visitor is offered the page as it is: the scenes go on loading behind their pictures */
const OFFER = 5000;

export default function PageLoader() {
  const root = useRef<HTMLDivElement>(null);
  const path = usePathname();

  useEffect(() => {
    const html = document.documentElement;
    const el = root.current!;
    if (html.classList.contains("is-loaded")) return;
    lock();
    const photos = [...document.querySelectorAll<HTMLImageElement>("main img")].filter((i) => i.loading !== "lazy");
    const scenes = [...document.querySelectorAll<HTMLElement>("[data-loading]")];
    const label = el.querySelector<HTMLElement>(".loader-label")!;
    const count = el.querySelector<HTMLElement>(".loader-count")!;
    const go = el.querySelector<HTMLButtonElement>(".loader-go")!;
    let asked = false;
    go.onclick = () => (asked = true);
    if (scenes.length) label.textContent = scenes[0].dataset.loading!;
    let fonts = 0;
    document.fonts.ready.then(() => (fonts = 1));

    const t0 = performance.now();
    let before = t0;
    let shown = 0;
    let first = 0;
    let raf = requestAnimationFrame(function frame(now) {
      const dt = Math.min(0.1, Math.max(0, now - before) / 1000);
      before = now;
      const t = now - t0;
      const photo = photos.length ? photos.filter((i) => i.complete).length / photos.length : 1;
      const each = scenes.map((s) => parts.get(s.id) ?? 0);
      let got = 0.8 * photo + 0.2 * fonts;
      let late = t > MAX;
      if (scenes.length) {
        if (each[0] === 1) first ||= t;
        got = 0.2 * got + 0.8 * (each.reduce((a, b) => a + b) / each.length);
        late = t > MAX_3D || (first > 0 && t > first + MAX_REST);
        go.hidden = now < OFFER; // since the visitor opened the page
      }
      const goal = late || asked ? 1 : got;
      shown = Math.min(goal, shown + Math.max(0.6, (goal - shown) * 7) * dt);
      el.style.setProperty("--v", shown.toFixed(3));
      count.textContent = String(Math.floor(shown * 100)).padStart(3, "0");
      if (shown < 0.999) {
        raf = requestAnimationFrame(frame);
        return;
      }
      count.textContent = "100";
      html.classList.add("is-loaded");
      unlock();
      dispatchEvent(new Event("page:loaded"));
    });
    return () => {
      cancelAnimationFrame(raf);
      unlock();
    };
  }, []);

  useEffect(() => {
    const main = document.querySelector("main");
    if (!main) return;
    const wait = (i: HTMLImageElement) => {
      if (i.complete) return; // already here, or already failed
      i.classList.add("img-wait");
      const done = () => i.classList.remove("img-wait");
      i.addEventListener("load", done, { once: true });
      i.addEventListener("error", done, { once: true });
    };
    document.querySelectorAll<HTMLImageElement>("main img, .menu img").forEach(wait);
    // photos that are put in later, such as the car picked on the Garage's stage
    const added = new MutationObserver((list) => {
      for (const m of list)
        for (const n of m.addedNodes) {
          if (n instanceof HTMLImageElement) wait(n);
          else if (n instanceof Element) n.querySelectorAll("img").forEach(wait);
        }
    });
    added.observe(main, { childList: true, subtree: true });
    return () => added.disconnect();
  }, [path]);

  return (
    <div ref={root} className="loader">
      <div className="loader-crest" aria-hidden="true">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/brand/phoenix-logo-220.webp" alt="" width={220} height={220} />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/brand/phoenix-logo-220.webp" alt="" width={220} height={220} />
      </div>
      <p className="loader-label" aria-hidden="true">
        Loading
      </p>
      <p className="loader-count" aria-hidden="true">
        000
      </p>
      <button type="button" className="btn btn-line loader-go" hidden>
        Continue without waiting
      </button>
    </div>
  );
}
