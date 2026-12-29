// The Garage (/garage): the cars the team has photos of, newest first. Honours names a few older ones.
// Earlier cars come from the team's previous website (phoenix-racing-zeta.vercel.app/cars); verify before launch.

export type EarlierCar = {
  name: string;
  year: string;
  kind: string;
  img: string;
  w: number;
  h: number;
  alt: string;
  results?: string[];
  number?: string;
  isRender?: boolean;
};

export const tadit = {
  name: "Tadit",
  year: "2024–25",
  kind: "Electric Formula Student car",
  number: "E25",
  img: "/images/garage/tadit.webp",
  w: 1600,
  h: 705,
  alt: "Tadit, car E25, on the grid with its blue phoenix livery",
  extra: [
    { src: "/images/garage/tadit-track.webp", w: 1600, h: 760, alt: "Tadit and a second car on the start line" },
    { src: "/images/garage/tadit-grid.webp", w: 1120, h: 630, alt: "Tadit in the paddock in front of the crowd" },
  ],
  specs: [
    { k: "Motors", v: "2 × AGNI 119R" },
    { k: "Cells", v: "A123 20 Ah LFP, 48S2P" },
    { k: "Pack", v: "172 V, 7.36 kWh" },
    { k: "Mass", v: "320 kg" },
    { k: "Wheelbase", v: "1540 mm" },
    { k: "Track", v: "1210 mm" },
    { k: "0 to 60 km/h", v: "3 s" },
    { k: "Top speed", v: "75 km/h" },
  ],
  text: "Our first electric car on the road, and the car before Ashwath: twin AGNI motors, a battery pack built in-house, a hydraulic braking system and double-wishbone pushrod suspension on 13-inch MRF slicks.",
};

export const earlierCars: EarlierCar[] = [
  {
    name: "FBEV",
    year: "2023",
    kind: "Electric formula car, Formula Bharat",
    img: "/images/garage/fbev-2023.webp",
    w: 1483,
    h: 751,
    alt: "Render of the 2023 Formula Bharat electric car, number 105",
    isRender: true,
    results: ["3rd overall", "1st in concept goals and management report", "3rd in business presentation"],
  },
  {
    name: "EGKDC",
    year: "2020",
    kind: "Electric go-kart",
    img: "/images/garage/egkdc-2020.webp",
    w: 1600,
    h: 616,
    alt: "The 2020 electric go-kart in the paddock",
    results: ["Overall champions", "1st in endurance and fuel economy", "Best driver award"],
  },
  {
    name: "GKDC",
    year: "2019",
    kind: "Go-kart",
    img: "/images/garage/gkdc-2019.webp",
    w: 1549,
    h: 729,
    alt: "The 2019 go-kart at the track",
    results: ["Overall champions", "1st in skidpad, autocross, endurance and fuel economy", "Best driver, best design and best innovation"],
  },
  {
    name: "Chitrak",
    year: "2018",
    kind: "Formula Student car",
    number: "26",
    img: "/images/garage/chitrak.webp",
    w: 1280,
    h: 960,
    alt: "Chitrak, a yellow and black formula car numbered 26, on track",
  },
  {
    name: "Supra SAE",
    year: "2016",
    kind: "Formula Student car",
    number: "50",
    img: "/images/garage/supra-2016.webp",
    w: 1600,
    h: 725,
    alt: "The 2016 Supra SAE car, numbered 50, in the paddock",
    results: ["13th overall in India"],
  },
  {
    name: "Eklavya",
    year: "2011",
    kind: "All-terrain vehicle, Mini Baja",
    number: "70",
    img: "/images/garage/eklavya.webp",
    w: 1600,
    h: 1200,
    alt: "Eklavya, a red all-terrain buggy numbered 70, with a driver on board",
    results: ["39th of 50 at Mini Baja 2011"],
  },
  {
    name: "Anshumat",
    year: "2010",
    kind: "All-terrain vehicle",
    number: "58",
    img: "/images/garage/anshumat.webp",
    w: 1600,
    h: 1200,
    alt: "Anshumat, an all-terrain buggy numbered 58",
  },
];
