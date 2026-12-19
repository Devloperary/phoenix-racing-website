// All site content lives here. Verify every technical value with the department leads before launch.

// img: the photo the menu shows while this entry is hovered or focused, also used by the "Next page" panel.
// menuImg: a different photo for the menu only, when set.
export type Chapter = { id: string; title: string; blurb: string; href: string; img: string; menuImg?: string; drawing?: boolean };

// Menu entries, one per page.
export const chapters: Chapter[] = [
  { id: "home", title: "Home", blurb: "", href: "/", img: "/brand/phoenix-logo.png", drawing: true },
  { id: "garage", title: "The Garage", blurb: "Ashwath and every car before it", href: "/garage", img: "/images/car/g-pit.webp" },
  { id: "crew", title: "The Crew", blurb: "The people and the departments", href: "/crew", img: "/images/events/crew-wide.webp", menuImg: "/images/events/crew-pitbox.webp" },
  { id: "honours", title: "Honours", blurb: "Results and events", href: "/honours", img: "/images/events/fb-team-grid.webp", menuImg: "/images/events/supra-nose.webp" },
  { id: "partners", title: "Partners", blurb: "The companies behind the cars", href: "/partners", img: "/images/events/sponsor-panel.webp" },
  { id: "next-car", title: "Next car", blurb: "DLC03, for Formula Bharat 2028", href: "/next-car", img: "/images/events/pit-build.webp" },
  { id: "contact", title: "Contact", blurb: "Write to the team", href: "/contact", img: "/images/paddock-side.webp" },
];

// The contact buttons in Partners, Join, Contact and the footer use these. Empty values hide their links.
// The team's email (confirmed Dec 2026), Instagram and LinkedIn.
export const contact = {
  email: "sae@svnit.ac.in",
  instagram: "https://www.instagram.com/phoenixracing.sae/",
  linkedin: "https://www.linkedin.com/company/phoenix-racing-svnit/",
};

// "Ashwath, on paper": numbered parts on the chassis drawing (balloons 1–6, in this order)
export const blueprintParts: { name: string; note?: string }[] = [
  { name: "Front bulkhead" },
  { name: "Front hoop" },
  { name: "Main hoop" },
  { name: "Main hoop bracing" },
  { name: "Rear frame", note: "Motors and chain drive" },
  { name: "Side impact structure" },
];

// Key data in the drawing's title block (and the list under it on phones)
export const keyData: { label: string; value: string }[] = [
  { label: "Frame", value: "AISI 1080 tubular space frame" },
  { label: "Drive", value: "2 × AGNI 119R motors" },
  { label: "Peak torque", value: "136 N·m combined" },
  { label: "Final drive", value: "5 : 1 chain reduction" },
  { label: "Tyres", value: "MRF ZTWS 200/540-13" },
  { label: "Brakes", value: "Dual-circuit hydraulic, 60 : 40" },
  { label: "Mass", value: "About 300 kg, 45 : 55" },
];

export const departments: { name: string; what: string }[] = [
  { name: "Powertrain", what: "Motors, motor controller and the chain drive that turn stored energy into torque at the wheels." },
  { name: "Accumulator & HV", what: "The battery pack, its management system and the high-voltage safety chain around it." },
  { name: "LV & Safety", what: "The low-voltage network, shutdown circuit and every safety device the rules ask for." },
  { name: "Chassis", what: "The tubular steel space frame that carries the car and protects the driver." },
  { name: "Vehicle Dynamics", what: "Simulation and setup work that decides how the car turns, brakes and puts power down." },
  { name: "Suspension & Steering", what: "Double-wishbone corners, uprights, hubs and the steering system." },
  { name: "Brakes", what: "The dual-circuit hydraulic system, pedal box and brake balance." },
  { name: "Electronics & DAQ", what: "Sensors, data logging and the driver's dash." },
  { name: "Business", what: "Sponsorship, media, finance and the business plan presentation." },
];

// Where the team has been and where it goes next (the last entry is the next event).
export const timeline: { when: string; title: string; text: string; next?: boolean }[] = [
  { when: "2026", title: "Formula Bharat 2026", text: "Ashwath cleared technical inspection." },
  { when: "Sep 2026", title: "Supra SAE India 2026", text: "Ashwath went to Buddh International Circuit as car EV-15." },
  { when: "Next", title: "Formula Bharat 2028", text: "DLC03, our next car, is in design, with a new battery pack already being built.", next: true },
];

export const partners: string[] = ["K. Girdharlal", "Offside Works", "WhyPCB", "AGNI Motors", "SolidWorks", "MathWorks"];

export const garageSteps: { title: string; text: string }[] = [
  { title: "Design", text: "Every part starts in CAD, sized against the rulebook and the loads it will see." },
  { title: "Simulate", text: "Vehicle dynamics and structural checks before metal is cut." },
  { title: "Make", text: "The frame is welded and parts are machined in-house and with manufacturing partners." },
  { title: "Wire", text: "The battery pack, high-voltage system and low-voltage electronics go in and get tested." },
  { title: "Inspect", text: "Mechanical and electrical inspection, then the tilt, rain and brake tests at the event." },
  { title: "Race", text: "Static events in front of judges, then the dynamic events on track." },
];

export const recruitment: { title: string; text: string }[] = [
  { title: "Written test", text: "A short test on fundamentals for the department you apply to." },
  { title: "Interview", text: "A conversation with the department leads about how you think and what you want to build." },
  { title: "Junior training", text: "Three to four weeks of hands-on training before you join a department's work." },
];

// "Then we built it": callouts on the side photo (public/images/ashwath-built.webp, from assets/photos/p10).
// x, y = the point on the car, ly = where the label sits; all in % of the photo.
export const carCallouts: { label: string; value: string; x: number; y: number; ly: number; align: "left" | "right"; cog?: boolean }[] = [
  { label: "Race number", value: "EV-15, Supra SAE India 2026", x: 31, y: 51, ly: 11, align: "left" },
  { label: "Frame", value: "AISI 1080 tubular space frame", x: 62.5, y: 19, ly: 7, align: "left" },
  { label: "Drive", value: "2 × AGNI 119R motors, 136\u00a0N·m", x: 84, y: 46, ly: 26, align: "right" },
  { label: "Tyres", value: "MRF ZTWS 200/540-13", x: 37, y: 67, ly: 79, align: "left" },
  { label: "Mass", value: "About 300 kg, 45 : 55", x: 57, y: 61, ly: 87, align: "left" },
  { label: "Brakes", value: "Dual-circuit, 60 : 40 bias", x: 91, y: 64, ly: 79, align: "right" },
];
