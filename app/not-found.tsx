import type { Metadata } from "next";
import Link from "next/link";
import { PageHero } from "@/components/PageParts";

export const metadata: Metadata = { title: "Page not found", alternates: {} }; // no address of its own

export default function NotFound() {
  return (
    <main id="main" className="page-inner">
      <PageHero
        title="Page not found"
        photo={{ src: "/images/events/pit-work.webp", w: 1600, h: 1066, alt: "Working on Ashwath in the pit box", pos: "50% 40%" }}
        lede="There is nothing at this address. The link may be old, or mistyped."
        action={
          <div className="cta-row">
            <Link className="btn btn-solid" href="/">
              Go to Home
            </Link>
            <a className="btn btn-line" href="/ashwath">
              See Ashwath
            </a>
            <a className="btn btn-line" href="/contact">
              Contact us
            </a>
          </div>
        }
      />
    </main>
  );
}
