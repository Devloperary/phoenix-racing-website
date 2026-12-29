import type { Metadata } from "next";
import { AshwathOpening, CarGallery, Systems } from "@/components/AshwathParts";
import CarReveal from "@/components/CarReveal";
import InsideAshwath from "@/components/InsideAshwath";
import { NextPage } from "@/components/PageParts";
import Story3D from "@/components/story3d/Story3D";
import { carStory, tsacStory } from "@/lib/story3d";

export const metadata: Metadata = {
  title: "Ashwath",
  description:
    "Ashwath, the electric Formula Student car of Phoenix Racing Electric, SVNIT Surat, in 3D: walk around it, take it apart, open the battery pack, and read what every system does.",
};

export default function AshwathPage() {
  return (
    <main id="main" className="page-ashwath">
      <Story3D story={carStory} opening={<AshwathOpening />} />
      <Story3D story={tsacStory} />
      <InsideAshwath />
      <CarReveal />
      <Systems />
      <CarGallery />
      <NextPage to="garage" />
    </main>
  );
}
