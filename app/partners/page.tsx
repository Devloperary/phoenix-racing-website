import type { Metadata } from "next";
import { NextPage, PageHero } from "@/components/PageParts";
import { contact } from "@/lib/site";
import { currentPartners, partnerOffers, partners2024, partnersEarlier, type Logo } from "@/lib/pages";

export const metadata: Metadata = {
  title: "Partners",
  description: "The companies behind Phoenix Racing Electric's cars, and what partnering with an SVNIT Formula Student team gets you.",
};

function LogoWall({ logos }: { logos: Logo[] }) {
  return (
    <ul className="logo-wall">
      {logos.map((l) => (
        // the colour logo is a CSS background, so it only downloads on hover
        <li key={l.slug} className="shutter" style={{ ["--colour" as string]: `url(/images/partners/${l.slug}-c.webp)` }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="logo-mono" src={`/images/partners/${l.slug}.webp`} alt={l.name} width={l.w} height={l.h} loading="lazy" />
        </li>
      ))}
    </ul>
  );
}

export default function PartnersPage() {
  const mail = contact.email
    ? `mailto:${contact.email}?subject=${encodeURIComponent("Partnering with Phoenix Racing Electric")}`
    : null;
  return (
    <main id="main" className="page-inner" data-page="partners">
      <PageHero
        title="Partners"
        photo={{ src: "/images/rear-quarter.webp", w: 1280, h: 853, alt: "Partner decals on Ashwath's main hoop and rear bodywork", pos: "50% 40%" }}
        lede="A Formula Student car is paid for in parts, software, machining hours and money. These companies put them behind ours."
        action={mail && <a className="btn btn-solid" href={mail}>Become a partner</a>}
      />

      <section className="sec wrap" aria-labelledby="now-title">
        <div className="sec-head">
          <h2 id="now-title">Behind Ashwath</h2>
          <p>Our partners for the 2026 season.</p>
        </div>
        <ul className="pcards">
          {currentPartners.map((p) => (
            <li key={p.name} className="pcard shutter">
              <span className="pcard-gave">{p.gave}</span>
              <h3>{p.name}</h3>
              <p>{p.what}</p>
              {p.logo && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={`/images/partners/${p.logo}.webp`} alt="" width={240} height={83} loading="lazy" />
              )}
            </li>
          ))}
        </ul>
      </section>

      <section className="sec wrap" aria-labelledby="offer-title">
        <div className="sec-head">
          <h2 id="offer-title">What a partner gets</h2>
          {mail && (
            <div className="brochure">
              <a className="btn btn-solid brochure-btn" href={mail}>
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M4 6h16v12H4z" />
                  <path d="m4 7 8 6 8-6" />
                </svg>
                Ask for the sponsorship brochure
              </a>
            </div>
          )}
        </div>
        <dl className="defs">
          {partnerOffers.map((o) => (
            <div key={o.title}>
              <dt>{o.title}</dt>
              <dd>{o.text}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="sec wrap" aria-labelledby="fb24-title">
        <div className="sec-head">
          <h2 id="fb24-title">Formula Bharat 2024</h2>
          <p>The partners of our 2024 season.</p>
        </div>
        <LogoWall logos={partners2024} />
      </section>

      <section className="sec wrap" aria-labelledby="before-title">
        <div className="sec-head">
          <h2 id="before-title">Before that</h2>
          <p>Companies and institutions that backed the team&apos;s earlier cars.</p>
        </div>
        <LogoWall logos={partnersEarlier} />
      </section>

      <NextPage current="partners" />
    </main>
  );
}
