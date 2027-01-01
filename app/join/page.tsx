import type { Metadata } from "next";
import { NextPage, PageHero } from "@/components/PageParts";
import { deptSlug } from "@/lib/deptIcons";
import { team } from "@/lib/crew";
import { contact, departments } from "@/lib/site";
import { joinNotes, joinSteps } from "@/lib/pages";

export const metadata: Metadata = {
  title: "Join",
  description: "How to join Phoenix Racing Electric, the Formula Student electric team of SVNIT Surat: written test, interview and junior training.",
};

// a department with nobody on The Crew page yet has nothing to link to
const hasPeople = (department: string) => team.some((m) => m.department === department);

export default function JoinPage() {
  const mail = contact.email ? `mailto:${contact.email}?subject=${encodeURIComponent("Recruitment")}` : null;
  return (
    <main id="main" className="page-inner">
      <PageHero
        title="Join the team"
        photo={{ src: "/images/events/bic-pushout.webp", w: 1600, h: 1066, alt: "The team pushing Ashwath out of the pit lane at Supra SAE India 2026", pos: "50% 50%" }}
        lede="Every department takes new members, from high voltage to sponsorship. You don't need racing experience."
        action={mail && <a className="btn btn-solid" href={mail}>Ask about recruitment</a>}
      />

      <section className="sec wrap" aria-labelledby="how-title">
        <div className="sec-head">
          <h2 id="how-title">How recruitment works</h2>
          <p>Once a year, in three stages.</p>
        </div>
        <ol className="stages">
          {joinSteps.map((s, i) => (
            <li key={s.title}>
              <span className="stages-n">Stage {i + 1}</span>
              <h3>{s.title}</h3>
              <span className="stages-when">{s.when}</span>
              <p>{s.text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="sec wrap cols-2" aria-labelledby="where-title">
        <div>
          <h2 id="where-title" className="h-small">
            Where you could work
          </h2>
          <p className="plain">
            {departments.map((d, i) => (
              <span key={d.name}>
                {hasPeople(d.name) ? <a href={`/crew?dept=${deptSlug(d.name)}#team`}>{d.name}</a> : d.name}
                {i < departments.length - 2 ? ", " : i === departments.length - 2 ? " and " : "."}
              </span>
            ))}
          </p>
        </div>
        <dl className="qa">
          {joinNotes.map((n) => (
            <div key={n.q}>
              <dt>{n.q}</dt>
              <dd>{n.a}</dd>
            </div>
          ))}
        </dl>
      </section>

      <NextPage current="join" />
    </main>
  );
}
