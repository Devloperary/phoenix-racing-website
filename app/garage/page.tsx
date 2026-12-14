import type { Metadata } from "next";
import Blueprint from "@/components/Blueprint";
import CarReveal from "@/components/CarReveal";
import { NextPage } from "@/components/PageParts";
import GarageParts from "@/components/GarageParts";
import InsideAshwath from "@/components/InsideAshwath";

export const metadata: Metadata = {
  title: "The Garage",
  description:
    "Every car Phoenix Racing Electric of SVNIT Surat has built: watch Ashwath designed part by part from our CAD, then meet Tadit and the cars before them, from 2010 to today.",
};

export default function GaragePage() {
  return (
    <main id="main" className="page-garage">
      <Blueprint landing />
      <CarReveal />
      <GarageParts>
        <InsideAshwath />
      </GarageParts>
      <NextPage current="garage" />
    </main>
  );
}
