import type { Metadata } from "next";
import { NextPage } from "@/components/PageParts";
import GarageParts from "@/components/GarageParts";

export const metadata: Metadata = {
  title: "The Garage",
  description:
    "Every car Phoenix Racing Electric of SVNIT Surat has built: walk around Ashwath in 3D, then meet Tadit and the cars before them, from 2010 to today.",
};

export default function GaragePage() {
  return (
    <main id="main" className="page-garage">
      <GarageParts />
      <NextPage current="garage" />
    </main>
  );
}
