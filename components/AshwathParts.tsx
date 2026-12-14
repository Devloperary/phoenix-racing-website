"use client";

// Pieces of the Ashwath page (/ashwath): the page hero, the systems and the gallery.
import Image from "next/image";
import { useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { carGallery, heroStats, systems } from "@/lib/ashwath";

gsap.registerPlugin(useGSAP, ScrollTrigger);

const reduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export function AshwathHero() {
  const root = useRef<HTMLElement>(null);
  useGSAP(
    () => {
      if (reduced()) return;
      const q = gsap.utils.selector(root);
      gsap
        .timeline({ defaults: { ease: "power3.out" } })
        .from(q(".ah-name span"), { yPercent: 110, duration: 1, stagger: 0.05, ease: "expo.out" })
        .fromTo(q(".ah-photo"), { clipPath: "inset(0 0 100% 0)" }, { clipPath: "inset(0 0 0% 0)", duration: 1.1, ease: "power3.inOut" }, 0.2)
        .from(q(".ah-photo img"), { scale: 1.12, duration: 1.6 }, 0.2)
        .from(q(".ah-copy > *"), { opacity: 0, y: 20, duration: 0.7, stagger: 0.08 }, 0.6)
        .from(q(".ah-stats li"), { opacity: 0, y: 20, duration: 0.6, stagger: 0.07 }, 0.8);
    },
    { scope: root },
  );

  return (
    <section ref={root} className="ah" aria-labelledby="ah-title">
      <nav className="crumbs wrap" aria-label="Breadcrumb">
        <a href="/garage">The Garage</a>
        <span aria-hidden="true">/</span>
        <span aria-current="page">Ashwath</span>
      </nav>
      <h1 id="ah-title" className="ah-name" aria-label="Ashwath">
        {"ASHWATH".split("").map((l, i) => (
          <span key={i} aria-hidden="true">
            {l}
          </span>
        ))}
      </h1>
      <div className="ah-grid wrap">
        <div className="ah-copy">
          <p className="ah-lede">
            Our electric single-seater, designed and built by students at SVNIT Surat, and taken to Supra SAE India 2026
            as car EV-15.
          </p>
          <ul className="ah-stats">
            {heroStats.map((s) => (
              <li key={s.label}>
                <b>
                  {s.value}
                  {s.unit && <small>{s.unit}</small>}
                </b>
                <span>{s.label}</span>
              </li>
            ))}
          </ul>
        </div>
        <figure className="ah-photo">
          <Image
            src="/images/car/hero.webp"
            alt="Ashwath in three-quarter view outside the pits at Buddh International Circuit"
            width={1280}
            height={853}
            sizes="(max-width: 900px) 100vw, 60vw"
            priority
          />
        </figure>
      </div>
    </section>
  );
}

export function Systems() {
  const root = useRef<HTMLElement>(null);
  const [active, setActive] = useState(systems[0].id);

  useGSAP(
    () => {
      const q = gsap.utils.selector(root);
      // which system is on screen: highlights it in the side list
      q(".sys").forEach((el: HTMLElement) => {
        ScrollTrigger.create({
          trigger: el,
          start: "top 55%",
          end: "bottom 55%",
          onToggle: (self) => self.isActive && setActive(el.id),
        });
      });
      if (reduced()) return;
      q(".sys").forEach((el: HTMLElement) => {
        const tl = gsap.timeline({ scrollTrigger: { trigger: el, start: "top 78%", once: true } });
        tl.fromTo(el.querySelector(".sys-photo"), { clipPath: "inset(12% 0 12% 0)" }, { clipPath: "inset(0% 0 0% 0)", duration: 1, ease: "power3.out" })
          .from(el.querySelector(".sys-photo img"), { scale: 1.1, duration: 1.4, ease: "power3.out" }, 0)
          .from(el.querySelectorAll(".sys-body > *"), { opacity: 0, y: 24, duration: 0.6, stagger: 0.07, ease: "power3.out" }, 0.15);
      });
    },
    { scope: root },
  );

  return (
    <section ref={root} className="systems" aria-labelledby="systems-title">
      <div className="wrap systems-head">
        <h2 id="systems-title" className="h2">
          System by system
        </h2>
        <p className="lede">Six groups of the team, six parts of the car. Here is what each one built.</p>
      </div>
      <div className="wrap systems-grid">
        <nav className="systems-rail" aria-label="Systems">
          <ul>
            {systems.map((s) => (
              <li key={s.id}>
                <a href={`#${s.id}`} className={active === s.id ? "is-active" : ""} aria-current={active === s.id ? "true" : undefined}>
                  {s.name}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <div className="systems-list">
          {systems.map((s, i) => (
            <article key={s.id} id={s.id} className="sys" aria-labelledby={`${s.id}-t`}>
              <figure className="sys-photo">
                <Image src={s.img} alt={s.alt} width={1280} height={853} sizes="(max-width: 900px) 100vw, 60vw" loading={i < 1 ? "eager" : "lazy"} />
              </figure>
              <div className="sys-body">
                <h3 id={`${s.id}-t`} className="sys-name">
                  {s.name}
                </h3>
                <p className="sys-lead">{s.lead}</p>
                <dl className="sys-facts">
                  {s.facts.map((f) => (
                    <div key={f.k}>
                      <dt>{f.k}</dt>
                      <dd>{f.v}</dd>
                    </div>
                  ))}
                </dl>
                <p className="sys-text">{s.text}</p>
                {s.story && (
                  <aside className="sys-story">
                    <h4>{s.story.title}</h4>
                    <p>{s.story.text}</p>
                  </aside>
                )}
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

export function CarGallery() {
  return (
    <section className="band gallery car-gallery" aria-labelledby="cg-title">
      <div className="wrap">
        <h2 id="cg-title" className="h2">
          Ashwath at Supra SAE India 2026
        </h2>
        <p className="lede">Buddh International Circuit, Greater Noida. Swipe or scroll sideways.</p>
      </div>
      <ul className="gallery-strip">
        {carGallery.map((g) => (
          <li key={g.src}>
            <Image src={g.src} alt={g.alt} width={g.w} height={g.h} sizes="(max-width: 900px) 80vw, 40vw" />
          </li>
        ))}
      </ul>
    </section>
  );
}
