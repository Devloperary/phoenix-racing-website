"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { chapters } from "@/lib/site";

gsap.registerPlugin(useGSAP);

export default function SiteHeader() {
  const [open, setOpen] = useState(false);
  const [hidden, setHidden] = useState(false);
  // which menu photo is showing, and the one it is wiping over
  const [shot, setShot] = useState({ now: 0, prev: -1 });
  const show = (i: number) => setShot((s) => (s.now === i ? s : { now: i, prev: s.now }));
  const menuRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const tl = useRef<gsap.core.Timeline | null>(null);

  // Hide the bar while scrolling down, bring it back on the way up.
  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      setHidden(y > last && y > 120);
      last = y;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useGSAP(
    () => {
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      tl.current = gsap
        .timeline({ paused: true, defaults: { ease: "power3.out" } })
        .set(".menu", { visibility: "visible" })
        .fromTo(
          ".menu",
          { clipPath: "inset(0 0 100% 0)" },
          { clipPath: "inset(0 0 0% 0)", duration: reduce ? 0 : 0.6, ease: "power3.inOut" }
        )
        .fromTo(
          ".menu-item",
          { y: reduce ? 0 : 40, opacity: 0 },
          { y: 0, opacity: 1, duration: reduce ? 0 : 0.5, stagger: reduce ? 0 : 0.05 },
          "-=0.2"
        )
        .fromTo(".menu-shots", { clipPath: "inset(0 0 0 100%)" }, { clipPath: "inset(0 0 0 0%)", duration: reduce ? 0 : 0.7, ease: "power3.inOut" }, 0.15)
        .fromTo(".menu-aside", { opacity: 0 }, { opacity: 1, duration: reduce ? 0 : 0.4 }, "<0.1");
    },
    { scope: menuRef }
  );

  useEffect(() => {
    const t = tl.current;
    if (!t) return;
    document.documentElement.classList.toggle("menu-open", open); // the 3D tour waits (story3d/stage.ts)
    // the page behind the menu can't be reached with the keyboard while it is open
    for (const el of document.querySelectorAll("main, .site-footer, .skip")) el.toggleAttribute("inert", open);
    if (open) {
      document.body.style.overflow = "hidden";
      t.timeScale(1).play();
      menuRef.current?.querySelector<HTMLElement>("[data-first]")?.focus();
    } else {
      document.body.style.overflow = "";
      t.timeScale(1.6).reverse();
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        buttonRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <>
      <header className={`site-header${hidden && !open ? " is-hidden" : ""}${open ? " is-open" : ""}`}>
        <Link href="/" className="brand" aria-label="Phoenix Racing Electric, home" onClick={() => setOpen(false)}>
          <Image src="/brand/phoenix-logo.png" alt="" width={40} height={40} priority />
          <span className="brand-name">
            Phoenix Racing <span>Electric</span>
          </span>
        </Link>
        <button
          ref={buttonRef}
          type="button"
          className="menu-button"
          aria-expanded={open}
          aria-controls="site-menu"
          onClick={() => setOpen((v) => !v)}
        >
          <span className="menu-button-label">{open ? "Close" : "Menu"}</span>
          <span className="menu-button-icon" aria-hidden="true">
            <span />
            <span />
          </span>
        </button>
      </header>

      <div ref={menuRef}>
        <div id="site-menu" className="menu" role="dialog" aria-modal="true" aria-label="Site menu" inert={!open}>
          <nav className="menu-list" aria-label="Chapters" style={{ ["--n" as string]: chapters.length }}>
            <ul>
              {chapters.map((c, i) => (
                <li className="menu-item" key={c.id}>
                  <a
                    href={c.href}
                    onClick={() => setOpen(false)}
                    onMouseEnter={() => show(i)}
                    onFocus={() => show(i)}
                    className={shot.now === i ? "is-on" : undefined}
                    {...(i === 0 ? { "data-first": "" } : {})}
                  >
                    <span className="menu-thumb" aria-hidden="true">
                      <Image src={c.menuImg ?? c.img} alt="" width={160} height={100} sizes="96px" />
                    </span>
                    <span className="menu-title">{c.title}</span>
                    <span className="menu-blurb">{c.blurb}</span>
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <aside className="menu-aside" aria-hidden="true">
            <div className="menu-shots">
              {chapters.map((c, i) => (
                <figure
                  key={c.id}
                  className={`menu-shot${i === shot.now ? " is-now" : i === shot.prev ? " is-prev" : ""}${c.drawing ? " is-drawing" : ""}`}
                >
                  <Image src={c.menuImg ?? c.img} alt="" fill sizes="(max-width: 900px) 0px, 40vw" />
                </figure>
              ))}
              <p className="menu-shot-label">
                <span>{String(shot.now + 1).padStart(2, "0")} / {String(chapters.length).padStart(2, "0")}</span>
                {chapters[shot.now].blurb}
              </p>
            </div>
            <p className="menu-foot">Phoenix Racing Electric, SVNIT Surat</p>
          </aside>
        </div>
      </div>
    </>
  );
}
