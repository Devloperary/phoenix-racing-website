import type { Metadata, Viewport } from "next";
import { Anton, Archivo, Space_Grotesk } from "next/font/google";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import ScrollReveal from "@/components/ScrollReveal";
import Ambient from "@/components/Ambient";
import PageLoader from "@/components/PageLoader";
import { siteUrl } from "@/lib/url";
import "./globals.css";

const archivo = Archivo({
  subsets: ["latin"],
  axes: ["wdth"],
  variable: "--font-display",
  display: "swap",
});

const anton = Anton({ subsets: ["latin"], weight: "400", variable: "--font-num", display: "swap" });

const grotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-body",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  openGraph: { siteName: "Phoenix Racing Electric", type: "website", locale: "en_IN" },
  title: { default: "Phoenix Racing Electric", template: "%s | Phoenix Racing Electric" },
  description:
    "Phoenix Racing Electric is the Formula Student electric team of SVNIT Surat. Meet Ashwath, the race car we designed and built.",
  icons: { icon: "/brand/phoenix-icon-48.png", apple: "/brand/phoenix-apple-180.png" }, // small copies of the crest; the full logo is 156 KB
};

export const viewport: Viewport = {
  themeColor: "#071b2b",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${archivo.variable} ${grotesk.variable} ${anton.variable}`} suppressHydrationWarning>
      <head>
        {/* Marks JS as available before paint, so the front page's opening and the other pages' loading screen never flash. */}
        <script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js');document.documentElement.classList.add(location.pathname==='/'?'is-loaded':'intro-seen')" }} />
      </head>
      <body>
        <PageLoader />
        <Ambient />
        <a className="skip" href="#main">
          Skip to content
        </a>
        <SiteHeader />
        {children}
        <SiteFooter />
        <ScrollReveal />
      </body>
    </html>
  );
}
