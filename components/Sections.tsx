import Showcase, { type Card } from "@/components/Showcase";
import Marquee from "@/components/Marquee";
import CountUp from "@/components/CountUp";
import { advisory, team, teamDepartments } from "@/lib/crew";
import { heroStats } from "@/lib/ashwath";
import { facultyAdvisors, nextCar, partners2024, partnersEarlier, podiums, teamFacts } from "@/lib/pages";

// Home page under the hero: one card of details per part of the site, with its photos dealt beside it.

const L = (src: string, alt: string): Card => ({ src, w: 1280, h: 853, alt });
const P = (src: string, alt: string): Card => ({ src, w: 853, h: 1280, alt });

const carPhotos = [
  L("/images/car/g-low.webp", "Ashwath from low down at the side"),
  L("/images/car/g-side.webp", "Ashwath side on, outside the pits"),
  P("/images/car/g-front.webp", "Ashwath head on"),
  L("/images/car/g-rear.webp", "The rear of Ashwath"),
  L("/images/car/hero.webp", "Ashwath on the campus road"),
];
const honourPhotos = [
  { src: "/images/events/fb-grid.webp", w: 1280, h: 960, alt: "The car on the start line at Formula Bharat 2026" },
  { src: "/images/events/bic-lights.webp", w: 1600, h: 1066, alt: "The start lights at Supra SAE India 2026" },
  { src: "/images/events/fb-arch.webp", w: 1280, h: 853, alt: "The team at the Formula Bharat 2026 arch" },
  { src: "/images/events/burnout.webp", w: 1280, h: 720, alt: "The car at the finish flag" },
  { src: "/images/honours/track-car.webp", w: 1600, h: 900, alt: "The car on track with the team behind it" },
  { src: "/images/honours/track-team.webp", w: 1600, h: 1200, alt: "The team at a karting track" },
  { src: "/images/honours/stall-team.webp", w: 1600, h: 1200, alt: "Team members at an exhibition stall" },
];
const clubPhotos = [
  { src: "/images/events/crew-wide.webp", w: 1600, h: 1066, alt: "The team at Buddh International Circuit, 2026" },
  { src: "/images/events/bic-flag.webp", w: 1600, h: 1066, alt: "The Phoenix Racing flag under the grandstand" },
  L("/images/gallery/unveil-cover.webp", "Unveiling day at SVNIT"),
  P("/images/gallery/crowd-front.webp", "Students around the car on unveiling day"),
  { src: "/images/honours/team-car.webp", w: 1280, h: 720, alt: "The team with an earlier car" },
];
const crewPhotos = [
  { src: "/images/events/bic-pitlane.webp", w: 1600, h: 1066, alt: "The crew bringing Ashwath down the pit lane" },
  L("/images/crew-pit.webp", "The crew in the pit lane"),
  L("/images/garage-pit.webp", "Working on the car in the garage"),
  L("/images/gallery/rollout-push.webp", "Pushing the car out for a roll-out"),
  L("/images/gallery/unveil-reveal.webp", "The cover coming off Ashwath"),
];
const buildPhotos = [
  L("/images/car/g-garage.webp", "Ashwath in the paddock garage"),
  { src: "/images/events/pit-work.webp", w: 1600, h: 1066, alt: "Working on Ashwath in the pit box" },
  L("/images/gallery/rollout-paddock.webp", "The car in the paddock area on campus"),
];

// The crew card: the team in numbers.
const crewFigures = [
  { value: team.length, label: "Students in the team" },
  { value: teamDepartments, label: "Departments" },
  { value: advisory.length, label: "Seniors advising" },
  { value: facultyAdvisors.length, label: "Faculty advisors" },
];

export default function Sections() {

  return (
    <>
      <div id="about" className="show-list">
        <Showcase id="hm-club" photos={clubPhotos}>
          <p className="show-kicker">The club</p>
          <h2 id="hm-club">Phoenix Racing Electric</h2>
          <p className="show-line">The Formula Student electric team of SVNIT Surat. We design, build and race one car a season.</p>
          <dl className="show-facts">
            {teamFacts.map((f) => (
              <div key={f.label}>
                <dt>{f.label}</dt>
                <dd>{f.value}</dd>
              </div>
            ))}
          </dl>
        </Showcase>

        <Showcase id="hm-car" photos={carPhotos} flip>
          <p className="show-kicker">The car</p>
          <h2 id="hm-car">Ashwath</h2>
          <dl className="show-facts">
            {heroStats.map((s) => (
              <div key={s.label}>
                <dt>{s.label}</dt>
                <dd>
                  {s.value}
                  {s.unit && <small> {s.unit}</small>}
                </dd>
              </div>
            ))}
          </dl>
          <div className="more-row">
            <a className="more" href="/ashwath">Meet Ashwath</a>
            <a className="more" href="/garage">All our cars</a>
          </div>
        </Showcase>

        <Showcase id="hm-crew" photos={crewPhotos}>
          <p className="show-kicker">The crew</p>
          <h2 id="hm-crew">The people, 2026–27</h2>
          <dl className="show-facts">
            {crewFigures.map((f) => (
              <div key={f.label}>
                <dt>{f.label}</dt>
                <dd>
                  <CountUp value={f.value} />
                </dd>
              </div>
            ))}
          </dl>
          <p className="show-line">
            Open to students from every branch at SVNIT. Each department owns a real part of the car, from the battery
            pack to the brakes.
          </p>
          <a className="more" href="/crew">Meet the crew</a>
        </Showcase>

        <Showcase id="hm-hon" photos={honourPhotos} flip>
          <p className="show-kicker">Honours</p>
          <h2 id="hm-hon">On the podium</h2>
          <ul className="show-rows">
            {podiums.slice(0, 5).map((r) => (
              <li key={r.year + r.event}>
                <span>{r.year}</span>
                {r.event}
                <em>{r.marks[0]}</em>
              </li>
            ))}
          </ul>
          <a className="more" href="/honours">All results</a>
        </Showcase>

        <Showcase id="hm-next" photos={buildPhotos}>
          <p className="show-kicker">Next car</p>
          <h2 id="hm-next">{nextCar.name}</h2>
          <dl className="show-facts show-facts-1">
            {nextCar.status.slice(1).map((s) => (
              <div key={s.k}>
                <dt>{s.k}</dt>
                <dd className="show-dd-text">{s.v}</dd>
              </div>
            ))}
          </dl>
          <a className="more" href="/next-car">Where it stands</a>
        </Showcase>
      </div>

      {/* partners: an endless row of logos */}
      <section className="partners-run" aria-labelledby="hm-par">
        <div className="wrap partners-run-head">
          <h2 id="hm-par">Backed by</h2>
          <a className="more" href="/partners">All partners</a>
        </div>
        <Marquee rows={[partners2024, partnersEarlier]} />
      </section>

    </>
  );
}
