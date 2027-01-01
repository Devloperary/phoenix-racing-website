import type { Metadata } from "next";
import Image from "next/image";
import CountUp from "@/components/CountUp";
import { NextPage, PageHero } from "@/components/PageParts";
import CrewGrid from "@/components/CrewGrid";
import MemberCard from "@/components/MemberCard";
import { departments } from "@/lib/site";
import { ADVISORY, advisory, members, team, teamDepartments } from "@/lib/crew";
import { alumniAt, facultyAdvisors, teamFacts } from "@/lib/pages";

export const metadata: Metadata = {
  title: "The Crew",
  description: "The students of Phoenix Racing Electric, SVNIT Surat: the 2026–27 team by department, the seniors who advise it and our faculty advisors.",
};

const unveiling: [string, string, number, number][] = [
  ["run-corner", "Ashwath turning in on the campus show run", 1280, 853],
  ["run-trees", "Ashwath driving under the trees on the campus road", 1280, 853],
  ["run-low", "Ashwath head-on, low down, on the show run", 853, 1280],
  ["run-crowd", "Students watching Ashwath go past", 1280, 853],
  ["run-shade", "Ashwath on the show run in the shade", 1280, 853],
  ["unveil-cover", "Ashwath under its blue cover before the reveal", 1280, 853],
  ["unveil-reveal", "The cover being pulled off the nose", 1280, 853],
  ["rollout-front", "A driver in the car on its first roll-out", 1280, 853],
  ["crowd-front", "Students crowding around the car", 853, 1280],
  ["rollout-side", "The car being pushed along the campus road", 1280, 853],
  ["rollout-low", "Low front view of the car with the driver aboard", 853, 1280],
  ["rollout-paddock", "The car in the paddock area on campus", 1280, 853],
  ["rollout-push", "Team members pushing the car with the push bar", 1280, 853],
];

export default function CrewPage() {
  return (
    <main id="main" className="page-inner">
      <PageHero
        title="The Crew"
        whole
        photo={{ src: "/images/events/crew-wide.webp", w: 1600, h: 1066, alt: "The Phoenix Racing Electric team with Ashwath at Buddh International Circuit", pos: "50% 70%" }}
        lede={`${team.length} students in the 2026–27 team and ${advisory.length} seniors who advise them, from across SVNIT.`}
      />

      <section className="sec wrap crew-lead">
        <p className="intro-text">
          The team works in {teamDepartments} departments that design, build, wire and test one car a season. The
          same students then defend it in front of industry judges in the design, cost and business events.
        </p>
        <dl className="crew-figs">
          {teamFacts.map((f) => (
            <div key={f.label}>
              <dt>{f.label}</dt>
              {/^\d+$/.test(f.value) ? (
                <dd>
                  <CountUp value={Number(f.value)} />
                </dd>
              ) : (
                <dd className="is-long">{f.value}</dd>
              )}
            </div>
          ))}
        </dl>
      </section>

      <section id="team" className="sec sec-team" aria-labelledby="team-title">
        <CrewGrid
          members={members.filter((m) => m.department !== ADVISORY)}
          departments={departments}
          head={
            <div className="sec-head">
              <h2 id="team-title">The Team</h2>
              <p>The 2026–27 crew building DLC03, by department.</p>
            </div>
          }
        />
      </section>

      <section className="sec wrap advisory" aria-labelledby="adv-title">
        <div className="sec-head">
          <h2 id="adv-title">Advisory Committee</h2>
          <p>Seniors from the 2023 batch who built the earlier cars and now guide the team.</p>
        </div>
        <div className="mgrid mgrid-quiet">
          {members
            .filter((m) => m.department === ADVISORY)
            .map((m) => (
              <MemberCard key={m.name} m={m} />
            ))}
        </div>
      </section>

      <section className="sec" aria-labelledby="gallery-title">
        <div className="wrap sec-head">
          <h2 id="gallery-title">Show Run</h2>
          <p>The cover comes off at SVNIT, then the car rolls out on campus for the first time.</p>
        </div>
        {/* runs by itself, endlessly; the second copy makes the loop seamless and is hidden from screen readers */}
        <div className="show-run" tabIndex={0} role="group" aria-label="Show Run photos">
          {[0, 1].map((copy) => (
            <ul key={copy} aria-hidden={copy === 1} aria-label={copy === 0 ? "Show run photos" : undefined}>
              {unveiling.map(([src, alt, w, h]) => (
                <li key={src}>
                  <Image src={`/images/gallery/${src}.webp`} alt={copy === 0 ? alt : ""} width={w} height={h} sizes="(max-width: 900px) 70vw, 34vw" />
                </li>
              ))}
            </ul>
          ))}
        </div>
      </section>

      <section className="sec wrap cols-2">
        <div>
          <h2 className="h-small">Faculty advisors</h2>
          <ul className="people people-1">
            {facultyAdvisors.map((a) => (
              <li key={a.name} className="person-photo">
                <Image src={a.photo} alt={a.name} width={160} height={200} sizes="80px" />
                <span className="people-name">{a.name}</span>
                <span className="people-role">{a.title}</span>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h2 className="h-small">After the team</h2>
          <p className="plain">Past members have gone on to work at:</p>
          <ul className="alumni-at">
            {alumniAt.map((c) => (
              <li key={c}>{c}</li>
            ))}
          </ul>
        </div>
      </section>

      <NextPage current="crew" />
    </main>
  );
}
