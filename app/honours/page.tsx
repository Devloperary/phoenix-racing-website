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
        portrait
        photo={{
          src: "/images/events/supra-nose.webp",
          w: 1066,
          h: 1600,
          alt: "Ashwath, car EV-15, head on with a driver aboard at Supra SAE India 2026",
          pos: "50% 71%",
        }}
        lede="Since 2005: Baja in India and the USA, go-kart championships, third at Formula Bharat 2023, then two electric cars on the road: Tadit and Ashwath."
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
          {[honoursPhotos[2], honoursPhotos[3]].map((p) => (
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
