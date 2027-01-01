import Preloader from "@/components/Preloader";
import Hero from "@/components/Hero";
import HeroFigures from "@/components/HeroFigures";
import Sections from "@/components/Sections";
import { contact } from "@/lib/site";
import { siteUrl } from "@/lib/url";

// Tells search engines who the team is (schema.org).
const about = {
  "@context": "https://schema.org",
  "@type": "SportsTeam",
  name: "Phoenix Racing Electric",
  alternateName: "Phoenix Racing",
  sport: "Formula Student",
  url: siteUrl,
  logo: `${siteUrl}/brand/phoenix-logo.png`,
  email: contact.email,
  foundingDate: "2005",
  parentOrganization: { "@type": "CollegeOrUniversity", name: "Sardar Vallabhbhai National Institute of Technology, Surat", url: "https://www.svnit.ac.in" },
  sameAs: [contact.instagram, contact.linkedin].filter(Boolean),
};

export default function Home() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(about) }} />
      <Preloader />
      <main id="main">
        <Hero />
        <HeroFigures />
        <Sections />
      </main>
    </>
  );
}
