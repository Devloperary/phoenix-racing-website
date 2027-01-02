"use client";

// Two endless rows of partner logos running opposite ways, never stopping (the team's choice).
// Hovering a logo with a mouse shows it in colour. Reduced motion shows them still, as a grid.
import type { Logo } from "@/lib/pages";

function Row({ logos, reverse }: { logos: Logo[]; reverse?: boolean }) {
  return (
    <ul className={reverse ? "is-reverse" : undefined}>
      {[...logos, ...logos].map((l, i) => (
        <li
          key={i}
          aria-hidden={i >= logos.length}
          style={{ ["--colour" as string]: `url(/images/partners/${l.slug}-c.webp)` }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={`/images/partners/${l.slug}.webp`} alt={i < logos.length ? l.name : ""} width={l.w} height={l.h} loading="lazy" />
        </li>
      ))}
    </ul>
  );
}

export default function Marquee({ rows }: { rows: Logo[][] }) {
  return (
    <div className="marquee">
      {rows.map((r, i) => (
        <Row key={i} logos={r} reverse={i % 2 === 1} />
      ))}
    </div>
  );
}
