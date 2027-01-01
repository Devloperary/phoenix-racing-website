import Image from "next/image";
import Link from "next/link";
import { chapters, contact } from "@/lib/site";
import { address } from "@/lib/pages";
import { members } from "@/lib/crew";

const mail = (subject: string) =>
  `mailto:${contact.email}?subject=${encodeURIComponent(subject)}`;
// the site's developers, linked to their LinkedIn from the crew list
const devs = ["Ary Patel", "Manan Parmar"].map((name) => members.find((m) => m.name === name));

export default function SiteFooter() {
  const pages = [
    { id: "ashwath", title: "Ashwath", href: "/ashwath" },
    ...chapters.filter((c) => c.id !== "home"),
  ];
  return (
    <footer className="site-footer">
      <div className="wrap ft-partner">
        <p>
          Put your name on <b>DLC03</b>.
        </p>
        <a className="btn btn-solid" href="/partners">
          Become a partner
        </a>
      </div>

      <div className="wrap ft-top">
        <Link href="/" className="ft-brand">
          <Image src="/brand/phoenix-logo.png" alt="" width={64} height={64} />
          <span>
            Phoenix Racing Electric
            <small>Formula Student electric team of SVNIT Surat</small>
          </span>
        </Link>
        {contact.email && (
          <div className="ft-mail">
            <span>Write to us</span>
            <a href={`mailto:${contact.email}`}>{contact.email}</a>
          </div>
        )}
      </div>

      <div className="wrap ft-cols">
        <nav aria-label="Footer">
          <h2>Pages</h2>
          <ul className="ft-pages">
            {pages.map((p) => (
              <li key={p.id}>
                <a href={p.href}>{p.title}</a>
              </li>
            ))}
          </ul>
        </nav>
        <div>
          <h2>Visit</h2>
          <address>
            {address.place}
            <br />
            {address.campus}
          </address>
          <a href={address.map} target="_blank" rel="noopener noreferrer">
            Open in Google Maps
          </a>
        </div>
        {contact.email && (
          <div>
            <h2>Get in touch</h2>
            <ul>
              <li>
                <a href={mail("Sponsorship brochure request")}>
                  Ask for the sponsorship brochure
                </a>
              </li>
              <li>
                <a href={mail("Media or event request")}>Media and events</a>
              </li>
              {contact.instagram && (
                <li>
                  <a href={contact.instagram} target="_blank" rel="noopener noreferrer">
                    Instagram
                  </a>
                </li>
              )}
              {contact.linkedin && (
                <li>
                  <a href={contact.linkedin} target="_blank" rel="noopener noreferrer">
                    LinkedIn
                  </a>
                </li>
              )}
            </ul>
          </div>
        )}
      </div>

      <div className="wrap ft-bottom">
        <span>© Phoenix Racing Electric, SVNIT Surat</span>
        <p className="ft-developed">
          Developed by{" "}
          <span className="ft-devs">
            {devs.map((m, i) =>
              m ? (
                <span key={m.name}>
                  {i > 0 && " & "}
                  {m.linkedin ? (
                    <a href={m.linkedin} target="_blank" rel="noopener noreferrer">
                      {m.name.split(" ")[0]}
                    </a>
                  ) : (
                    m.name.split(" ")[0]
                  )}
                </span>
              ) : null,
            )}
          </span>
        </p>
        <a href="#">Back to top</a>
      </div>
    </footer>
  );
}
