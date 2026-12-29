"use client";

// Shared pieces for the inner pages: a full-bleed photo hero, and the photo link on to the next page.
import { useRef } from "react";
import Image from "next/image";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { chapters } from "@/lib/site";
import { whenLoaded } from "@/lib/loading";

gsap.registerPlugin(useGSAP);

export type Photo = { src: string; w: number; h: number; alt: string; pos?: string };

type HeroProps = {
  title: string;
  photo: Photo;
  lede: React.ReactNode;
  action?: React.ReactNode;
  /** on phones, show the whole photo above the title instead of cropping it to fill the screen */
  whole?: boolean;
  /** a tall photo: on wide screens it is shown whole on the right, over a blurred copy of itself */
  portrait?: boolean;
};

export function PageHero({ title, photo, lede, action, whole, portrait }: HeroProps) {
  const root = useRef<HTMLElement>(null);
  useGSAP(
    () => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const q = gsap.utils.selector(root);
      const tl = gsap
        .timeline({ paused: true, defaults: { ease: "power3.out" } })
        .from(q(".ph-photo img"), { scale: 1.08, duration: 1.8, ease: "power2.out" }, 0)
        .from(q(".ph-title span"), { yPercent: 105, duration: 1.1, stagger: 0.08, ease: "expo.out" }, 0.15)
        .from(q(".ph-foot"), { opacity: 0, y: 16, duration: 0.7 }, 0.55);
      return whenLoaded(() => tl.play());
    },
    { scope: root },
  );

  return (
    <header ref={root} className={`ph${whole ? " ph--whole" : ""}${portrait ? " ph--portrait" : ""}`}>
      <figure className="ph-photo">
        {portrait && <Image className="ph-blur" src={photo.src} alt="" width={photo.w} height={photo.h} sizes="100vw" priority aria-hidden="true" />}
        <Image className="ph-main" src={photo.src} alt={photo.alt} width={photo.w} height={photo.h} sizes="100vw" priority style={{ objectPosition: photo.pos }} />
      </figure>
      <div className="wrap ph-body">
        <h1 className="ph-title">
          {title.split(" ").map((w, i) => (
            <span key={i} className="ph-line">
              <span>{w}</span>
            </span>
          ))}
        </h1>
        <div className="ph-foot">
          <p className="ph-lede">{lede}</p>
          {action}
        </div>
      </div>
    </header>
  );
}

// The last thing on every inner page: one large photo that leads to the next page in the menu order.
export function NextPage({ current, to }: { current?: string; to?: string }) {
  const pages = chapters.filter((c) => c.id !== "home");
  const i = pages.findIndex((c) => c.id === current);
  const next = to ? pages.find((c) => c.id === to)! : pages[(i + 1) % pages.length];
  return (
    <a className="np" href={next.href}>
      <Image src={next.img} alt="" fill sizes="100vw" />
      <span className="wrap np-body">
        <span className="np-label">Next page</span>
        <span className="np-title">{next.title}</span>
        <span className="np-blurb">{next.blurb}</span>
      </span>
    </a>
  );
}
