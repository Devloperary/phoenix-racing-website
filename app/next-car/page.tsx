import type { Metadata } from "next";
import { NextPage, PageHero } from "@/components/PageParts";
import { contact } from "@/lib/site";
import { nextCar } from "@/lib/pages";

export const metadata: Metadata = {
  title: "Next car",
  description: "DLC03, the next car from Phoenix Racing Electric, SVNIT Surat, being designed for Formula Bharat 2028.",
};

export default function NextCarPage() {
  return (
    <main id="main" className="page-inner">
      <PageHero
        title={nextCar.name}
        photo={{ src: "/images/events/pit-build.webp", w: 1600, h: 1066, alt: "Team members working on the car in the pit garage", pos: "50% 45%" }}
        lede={`The car after Ashwath, being designed for ${nextCar.target}.`}
      />

      <section className="sec wrap cols-2" aria-labelledby="nc-title">
        <div>
          <h2 id="nc-title" className="h-small">
            Where it stands
          </h2>
          <dl className="status">
            {nextCar.status.map((s) => (
              <div key={s.k}>
                <dt>{s.k}</dt>
                <dd>{s.v}</dd>
              </div>
            ))}
          </dl>
        </div>
        <p className="intro-text">
          Everything we learned taking Ashwath through inspection at Formula Bharat 2026 and racing it at Supra SAE
          India 2026 goes into {nextCar.name}. The battery pack is the first part being built.
        </p>
      </section>

      <section className="sec" aria-labelledby="frame-title">
        <div className="wrap sec-head">
          <h2 id="frame-title">Where it starts</h2>
          <p>Ashwath&apos;s frame, side view, drawn from our CAD. {nextCar.name}&apos;s drawings go here once its design is frozen.</p>
        </div>
        <figure className="wrap drawing">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/blueprint/frame-side.svg" alt="Side view line drawing of Ashwath's steel space frame" width={2388} height={1277} loading="lazy" />
        </figure>
      </section>

      <section className="sec wrap cta-row">
        <a className="btn btn-solid" href="/partners">
          Put your name on {nextCar.name}
        </a>
        <a className="btn btn-line" href="/join">
          Help build it
        </a>
        {contact.email && <span className="cta-note">Or write to {contact.email}</span>}
      </section>

      <NextPage current="next-car" />
    </main>
  );
}
