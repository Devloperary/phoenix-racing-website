// Content for the Ashwath page (/ashwath). Verify every value with the department leads before launch.
// Values here come from the team's own records (vehicle spec, status book, hub failure analysis, chassis CAD).

export const heroStats: { value: string; unit?: string; label: string }[] = [
  { value: "136", unit: "N·m", label: "Peak torque, two motors" },
  { value: "300", unit: "kg", label: "About, with a 45 : 55 split" },
  { value: "5 : 1", label: "Chain final drive" },
  { value: "60 : 40", label: "Brake bias, front to rear" },
];

export type System = {
  id: string;
  name: string;
  lead: string;
  img: string;
  alt: string;
  facts: { k: string; v: string }[];
  text: string;
  /** link to the matching stop of the 3D scene */
  in3D?: string;
  story?: { title: string; text: string };
};

export const systems: System[] = [
  {
    id: "powertrain",
    in3D: "#car-3d-4",
    name: "Powertrain",
    lead: "Two motors, one chain, no gearbox.",
    img: "/images/story/drive.webp",
    alt: "The rear of Ashwath, showing the motors, chain drive and rear suspension",
    facts: [
      { k: "Motors", v: "2 × AGNI 119R axial-flux DC" },
      { k: "Peak torque", v: "136 N·m combined" },
      { k: "Final drive", v: "5 : 1 chain, open differential" },
      { k: "Controller", v: "Kelly KDHE14401E" },
      { k: "Driveshafts", v: "EN24 steel, tripod CV joints" },
    ],
    text: "Two pancake-thin axial-flux motors sit in the rear frame and turn the rear wheels through a single 5 : 1 chain and an open differential. An electric motor has its full torque from standstill, so the car needs no gearbox and the driver never shifts.",
  },
  {
    id: "battery",
    in3D: "#tsac-3d-1",
    name: "Battery and high voltage",
    lead: "The pack, and everything that keeps it safe.",
    img: "/images/car/battery-3d.webp",
    alt: "3D view of Ashwath's battery pack with its orange high-voltage connector",
    facts: [
      { k: "Cells", v: "Molicel P45B lithium-ion" },
      { k: "Battery management", v: "Orion BMS 2" },
      { k: "Switching", v: "Two isolation relays with precharge" },
      { k: "Protection", v: "Main fuse, insulation monitoring" },
    ],
    text: "The accumulator sits in its own container. The battery management system watches every cell group, and the pack only connects to the motors after a precharge has brought the voltage up gently.",
  },
  {
    id: "chassis",
    in3D: "#car-3d-3",
    name: "Chassis",
    lead: "Steel tubes that carry every load and protect the driver.",
    img: "/images/story/frame.webp",
    alt: "Ashwath in three-quarter view, roll hoop and cockpit visible",
    facts: [
      { k: "Frame", v: "AISI 1080 tubular space frame" },
      { k: "Frame mass", v: "About 45 kg" },
      { k: "Frame size", v: "2380 × 656 × 1269 mm" },
      { k: "Car mass", v: "About 300 kg, 45 : 55 front to rear" },
    ],
    text: "Front and main roll hoops, a side impact structure and a rear frame for the drivetrain, all designed in CAD by the team. Scroll back up to the drawing to see every tube.",
  },
  {
    id: "suspension",
    in3D: "#car-3d-2",
    name: "Suspension and steering",
    lead: "Where the grip comes from.",
    img: "/images/car/suspension.webp",
    alt: "The nose of Ashwath with the front rockers and coilover dampers on top",
    facts: [
      { k: "Layout", v: "Double wishbones, pushrods and rockers" },
      { k: "Dampers", v: "Coilovers, mounted inboard" },
      { k: "Tyres", v: "MRF ZTWS 200/540-13 slicks" },
      { k: "Hubs", v: "EN24 steel" },
    ],
    text: "Pushrods take the wheel loads up to rockers and coilover dampers mounted on the frame, which keeps the dampers out of the airflow and easy to reach at the track.",
    story: {
      title: "What a broken hub taught us",
      text: "A hub and stub axle spline failed. We found two causes: the EN24 hub had never been heat treated, and with no spigot to locate the wheel, braking and cornering loads went through the wheel bolts in shear. The fix is now part of the next car: quench and temper before finish machining, and a 70 mm spigot with an H7/h6 fit, machined in the same setup as the bearing bore.",
    },
  },
  {
    id: "brakes",
    name: "Brakes",
    lead: "Two circuits, so one leak never takes all the braking.",
    img: "/images/story/brakes.webp",
    alt: "Ashwath rolling toward the camera with a driver on board",
    facts: [
      { k: "System", v: "Dual-circuit hydraulic" },
      { k: "Bias", v: "60 : 40, front to rear" },
      { k: "Adjustment", v: "Balance bar between the master cylinders" },
    ],
    text: "The front and rear brakes run on separate hydraulic circuits. A balance bar on the pedal splits the driver's effort between them, set at 60 % front because that is where the load goes when the car slows down.",
  },
  {
    id: "safety",
    in3D: "#car-3d-5",
    name: "Safety and electronics",
    lead: "Open any switch in the loop and the high voltage goes away.",
    img: "/images/car/safety.webp",
    alt: "The rear of Ashwath with the firewall, safety connectors and the light on the main hoop",
    facts: [
      { k: "Shutdown circuit", v: "One loop through every safety device" },
      { k: "Monitoring", v: "IMD for insulation, AMS for the cells" },
      { k: "Pedals", v: "APPS and BSPD checks on throttle and brake" },
      { k: "Indicator", v: "TSAL on the main hoop" },
    ],
    text: "A shutdown circuit runs through every safety device on the car. If any of them trips, the isolation relays open and the pack is cut off. The light on top of the main hoop tells everyone around the car whether it is live.",
  },
];

export const carGallery: { src: string; w: number; h: number; alt: string }[] = [
  { src: "/images/car/g-pit.webp", w: 1280, h: 853, alt: "Ashwath parked outside its pit garage" },
  { src: "/images/car/g-front.webp", w: 853, h: 1280, alt: "Ashwath head-on with the EV-15 roundel" },
  { src: "/images/car/g-nose.webp", w: 853, h: 1280, alt: "Ashwath nose-on in the pit lane" },
  { src: "/images/car/g-rear.webp", w: 1280, h: 853, alt: "Close-up of the rear rockers and coilovers" },
  { src: "/images/car/g-side.webp", w: 1280, h: 853, alt: "Ashwath in side view outside the pits" },
  { src: "/images/car/g-driver.webp", w: 853, h: 1280, alt: "A driver strapped into Ashwath" },
  { src: "/images/car/g-cockpit.webp", w: 1066, h: 1600, alt: "The driver in Ashwath's cockpit, seen over the main hoop" },
  { src: "/images/car/g-low.webp", w: 1280, h: 853, alt: "Ashwath side-on, low angle, phoenix livery" },
  { src: "/images/car/g-garage.webp", w: 1280, h: 853, alt: "Ashwath in front of the pit garages" },
];
