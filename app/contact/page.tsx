import type { Metadata } from "next";
import { NextPage, PageHero } from "@/components/PageParts";
import { contact } from "@/lib/site";
import { address, facultyAdvisors } from "@/lib/pages";

export const metadata: Metadata = {
  title: "Contact",
  description: "Write to Phoenix Racing Electric, the Formula Student electric team of SVNIT Surat, about partnering, joining or visiting.",
};

const reasons = [
  { subject: "Partnering with Phoenix Racing Electric", title: "Partnering", text: "Sponsorship, parts, software or manufacturing support." },
  { subject: "Recruitment", title: "Joining", text: "Questions from SVNIT students about recruitment." },
  { subject: "Media or event request", title: "Media and events", text: "Interviews, show runs and bringing the car to your event." },
];

export default function ContactPage() {
  return (
    <main id="main" className="page-inner">
      <PageHero
        title="Contact"
        photo={{ src: "/images/paddock-side.webp", w: 1280, h: 853, alt: "Ashwath in the paddock, seen from the side", pos: "50% 60%" }}
        lede="Tell us who you are and what you need, and the right department will reply."
      />

      {contact.email && (
        <section className="sec wrap" aria-labelledby="mail-title">
          <h2 id="mail-title" className="h-small">
            Email
          </h2>
          <a className="mail-big" href={`mailto:${contact.email}`}>
            {contact.email}
          </a>
          <ul className="reasons">
            {reasons.map((r) => (
              <li key={r.title}>
                <a href={`mailto:${contact.email}?subject=${encodeURIComponent(r.subject)}`}>
                  <b>{r.title}</b>
                  <span>{r.text}</span>
                </a>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="sec wrap cols-2" aria-labelledby="find-title">
        <div>
          <h2 id="find-title" className="h-small">
            Find us
          </h2>
          <address className="addr">
            Phoenix Racing Electric
            <br />
            {address.place}
            <br />
            {address.campus}
          </address>
          <a className="btn btn-line" href={address.map} target="_blank" rel="noopener noreferrer">
            Open in Google Maps
          </a>
        </div>
        <div>
          <h2 className="h-small">Faculty advisors</h2>
          <ul className="people people-1">
            {facultyAdvisors.map((a) => (
              <li key={a.name}>
                <span className="people-name">{a.name}</span>
                <span className="people-role">{a.title}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <NextPage current="contact" />
    </main>
  );
}
