// The words of the 3D scenes: the two on the Ashwath page, and the turning car in the Garage: one entry per camera stop, in order.
// Any stop can be linked to: /ashwath#car-3d-4 is the car's stop 4 (counting from 0).
// The camera path and what moves at each stop are in components/story3d/car.ts and tsac.ts.
export type Stop3D = { title: string; text?: string; steps?: string[] };
export type Story3D = {
  id: "car-3d" | "tsac-3d" | "garage-3d";
  /** said to screen readers, and shown under the picture when the 3D can't run */
  alt: string;
  poster: { wide: string; tall: string };
  stops: Stop3D[];
  /** shown under the first text */
  hint?: string;
  skip?: { label: string; href: string };
  /** buttons at the last stop; the first one is on at the start */
  modes: { id: string; label: string }[];
  loading: string;
};

export const carStory: Story3D = {
  id: "car-3d",
  alt: "3D model of Ashwath in its blue phoenix livery",
  poster: { wide: "/images/car/3d-car.webp", tall: "/images/car/3d-car-tall.webp" },
  loading: "Loading the 3D car",
  stops: [
    { title: "Ashwath" }, // the page's own opening text goes here (components/AshwathParts.tsx)
    { title: "The phoenix", text: "Blue and white feathers on gloss black, running back over both sides of the nose." },
    { title: "Pushrods and rockers", text: "Each front wheel pushes a rod up to an aluminium rocker, which squeezes the damper lying across the top of the frame." },
    { title: "Under the bodywork", text: "A welded steel space frame carries the driver, the battery and the drivetrain. The frame and drivetrain you see are our own CAD." },
    { title: "One chain, 5\u00a0:\u00a01", text: "Two AGNI 119R motors share a 15 tooth sprocket. It drives 75 teeth on the rear axle." },
    { title: "Red means live", text: "The light on the roll hoop flashes red while the high voltage is on. The car stops, the voltage goes, and it turns green." },
    { title: "Look around", text: "Drag to turn the car." },
  ],
  modes: [
    { id: "full", label: "Full car" },
    { id: "bare", label: "Bodywork off" },
  ],
};

export const garageStory: Story3D = {
  id: "garage-3d",
  alt: "3D model of Ashwath in its blue phoenix livery, turning slowly",
  poster: { wide: "/images/car/3d-garage.webp", tall: "/images/car/3d-garage-tall.webp" },
  loading: "Loading the 3D car",
  stops: [{ title: "The Garage" }], // the words stand in components/GarageParts.tsx
  modes: [],
};

export const tsacStory: Story3D = {
  id: "tsac-3d",
  alt: "3D model of Ashwath's battery pack, the TSAC, with its orange high-voltage connector",
  poster: { wide: "/images/car/3d-tsac.webp", tall: "/images/car/3d-tsac-tall.webp" },
  hint: "Scroll to open it. Drag to turn it.",
  skip: { label: "Skip the 3D battery", href: "#drawings" },
  loading: "Loading the 3D battery pack",
  stops: [
    { title: "Inside the TSAC", text: "Ashwath's battery pack: 320 cells, and everything that keeps them safe, in one box." },
    { title: "Four modules", text: "Each one lifts out by its own handles. Plugs on top connect them, and come off first when someone works on the pack." },
    { title: "80 cells in each", text: "Ten groups of eight Molicel P45B cells, held apart by 3D-printed holders and closed in by covers on both sides." },
    { title: "Every group is watched", text: "The Orion BMS 2 reads the cell groups one after another. If one leaves its safe range, the pack switches off." },
    {
      title: "Switched on in order",
      steps: ["The negative contactor closes.", "Precharge: a resistor lets the voltage rise gently.", "The positive contactor closes. The car is live."],
    },
    { title: "Always checking", text: "A Bender monitor looks for any leak from the high voltage to the chassis. Pull the orange connector and its interlock opens the shutdown circuit." },
    { title: "Look around", text: "Drag to turn the pack." },
  ],
  modes: [
    { id: "full", label: "Full pack" },
    { id: "bare", label: "Casing off" },
    { id: "apart", label: "Apart" },
  ],
};
