import type { Metadata } from "next";
import { AshwathHero, CarGallery, Systems } from "@/components/AshwathParts";
import { NextPage } from "@/components/PageParts";

export const metadata: Metadata = {
  title: "Ashwath",
  description:
    "Ashwath, the electric Formula Student car of Phoenix Racing Electric, SVNIT Surat: its numbers and every system on it.",
};

export default function AshwathPage() {
  return (
    <main id="main" className="page-ashwath">
      <AshwathHero />
      <Systems />
      <CarGallery />
      <NextPage to="garage" />
    </main>
  );
}
