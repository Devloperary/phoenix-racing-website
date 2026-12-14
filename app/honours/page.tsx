import type { Metadata } from "next";
import Image from "next/image";
import { NextPage, PageHero } from "@/components/PageParts";
import HonoursTimeline from "@/components/HonoursTimeline";
import { appearances, honoursPhotos, results } from "@/lib/pages";

export const metadata: Metadata = {
  title: "Honours",
  description:
    "Results of Phoenix Racing, SVNIT Surat, since 2005: from Garuna, India's first ATV with SAE India vehicle status, through Baja and go-kart wins to Formula Bharat and Supra 2026.",
};

export default function HonoursPage() {
  return (
    <main id="main" className="page-inner">
      <PageHero
        title="Honours"
        photo={{
          src: "/images/honours/track-car.webp",
          w: 1600,
          h: 900,
          alt: "The team's car on a track with the team and a banner behind it",
          pos: "50% 60%",
        }}
        lede="Since 2005: Baja in India and the USA, go-kart championships, third at Formula Bharat 2023, and a car at every event since."
      />

      <section className="sec" aria-labelledby="res-title">
        <div className="wrap sec-head">
          <h2 id="res-title">Results</h2>
          <p>
            From Garuna in 2005 to Ashwath in 2026.
          </p>
        </div>
        <HonoursTimeline results={results} />
      </section>

      <section className="sec" aria-labelledby="out-title">
        <div className="wrap sec-head">
          <h2 id="out-title">Off the track</h2>
          <p>
            Shows, expos and workshops where the cars met people outside the
            paddock.
          </p>
        </div>
        <div className="wrap photo-pair">
          {[honoursPhotos[1], honoursPhotos[3]].map((p) => (
            <figure key={p.src}>
              <Image
                src={p.src}
                alt={p.alt}
                width={p.w}
                height={p.h}
                sizes="(max-width: 900px) 100vw, 50vw"
              />
            </figure>
          ))}
        </div>
        <ol className="wrap events">
          {appearances.map((a) => (
            <li key={a.title}>
              <span className="events-date">{a.date}</span>
              <h3>{a.title}</h3>
              <p>{a.text}</p>
            </li>
          ))}
        </ol>
      </section>

      <NextPage current="honours" />
    </main>
  );
}
