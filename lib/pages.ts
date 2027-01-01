// Content for The Crew, Honours, Partners, Join, Next car and Contact.
// Older facts come from the team's previous website (phoenix-racing-zeta.vercel.app); verify before launch.
import { team, teamDepartments } from "./crew";

export const address = {
  place: "IC Engine Lab, Department of Mechanical Engineering",
  campus: "SVNIT, Ichchhanath, Surat, Gujarat 395007",
  // the pin from the previous website, on the SVNIT campus
  map: "https://www.google.com/maps/search/?api=1&query=21.1636389,72.7843611",
};

// Photos are the advisors' own from the SVNIT department faculty pages (svnit.ac.in, Dec 2026).
export const facultyAdvisors: { name: string; title: string; photo: string }[] = [
  { name: "Dr. Rohan Rahul Pande", title: "Faculty Chairman, Assistant Professor, Mechanical Engineering", photo: "/images/faculty/rohan-pande.webp" },
  { name: "Dr. Kamlesh Sorate", title: "Faculty Co-Chairman, Assistant Professor, Mechanical Engineering", photo: "/images/faculty/kamlesh-sorate.webp" },
  { name: "Dr. Jammala Venkataramanaiah", title: "Faculty Co-Chairman, Assistant Professor, Electrical Engineering", photo: "/images/faculty/j-venkataramanaiah.webp" },
];

// Companies past members went on to (from the previous website's alumni page).
// The 2021 and 2022 graduates; carmakers and automotive first.
export const alumniAt: string[] = [
  "Bajaj Auto",
  "Honda Motorcycle & Scooter India",
  "TVS Motor Company",
  "MG Motor India",
  "JCB India",
  "John Deere",
  "ARAI",
  "Reliance Industries",
  "BPCL",
  "HPCL",
  "Cairn Oil & Gas",
  "Vedanta",
  "Grasim Industries",
  "UPL",
  "Sun Petrochemicals",
  "Micron Technology",
  "Bharat Electronics",
  "Optum",
  "Merkle",
  "Intelliflo",
];

export const teamFacts: { value: string; label: string }[] = [
  { value: "2005", label: "Year the team was founded" },
  { value: String(teamDepartments), label: "Departments" },
  { value: String(team.length), label: "Students in the 2026–27 team" },
  { value: "2023–25", label: "Tadit, our first electric car on the road" },
];

// Honours, newest first. `marks` are the lines that matter most for that event.
export type Result = {
  year: string;
  event: string;
  car?: string;
  marks: string[];
  big?: string; // the headline placing, set large
  photos?: { src: string; w: number; h: number; alt: string; pos?: string }[]; // the first is shown largest
};

export const results: Result[] = [
  {
    year: "2026",
    event: "Supra SAE India",
    car: "Ashwath, car EV-15",
    marks: ["Cleared technical inspection"],
    photos: [
      { src: "/images/events/supra-side.webp", w: 1600, h: 1066, alt: "Ashwath, car EV-15, side on in front of the pit garages at Supra SAE India 2026", pos: "50% 62%" },
      { src: "/images/events/supra-front.webp", w: 1600, h: 1066, alt: "Ashwath head on with a driver aboard in the Buddh International Circuit paddock", pos: "50% 55%" },
      { src: "/images/events/bic-pitlane.webp", w: 1600, h: 1066, alt: "The crew bringing Ashwath down the pit lane", pos: "50% 60%" },
    ],
  },
  {
    year: "2026",
    event: "Formula Bharat",
    car: "Ashwath",
    marks: ["Cleared technical inspection"],
    photos: [
      { src: "/images/events/fb-team-grid.webp", w: 1280, h: 960, alt: "The team with Ashwath on the grid at Formula Bharat 2026", pos: "50% 60%" },
      { src: "/images/events/fb-car-side.webp", w: 1280, h: 960, alt: "Ashwath side on, on the grid at Formula Bharat 2026", pos: "50% 60%" },
      { src: "/images/events/fb-gantry.webp", w: 1280, h: 960, alt: "Ashwath with a driver aboard under the start gantry at Formula Bharat 2026", pos: "35% 70%" },
    ],
  },
  {
    year: "2024",
    event: "Formula Bharat",
    marks: ["Named the most active club of 2024 by Formula Bharat", "Qualified through the EV rulebook quiz, rank E28"],
    photos: [{ src: "/images/honours/track-team.webp", w: 1600, h: 1200, alt: "The team at Formula Bharat 2024", pos: "50% 55%" }],
  },
  {
    year: "2023",
    event: "Formula Bharat",
    car: "FBEV, electric formula car",
    big: "3rd",
    marks: ["3rd overall", "1st in the concept, goals and management report", "3rd in the business presentation"],
  },
  {
    year: "2020",
    event: "Electric Go-Kart Design Challenge",
    car: "Electric go-kart",
    big: "1st",
    marks: ["Overall champions", "1st in endurance and in fuel economy", "Best driver award"],
    photos: [{ src: "/images/garage/egkdc-2020.webp", w: 1600, h: 616, alt: "The 2020 electric go-kart in the paddock" }],
  },
  {
    year: "2019",
    event: "Go-Kart Design Challenge",
    car: "Go-kart",
    big: "1st",
    marks: ["Overall champions", "1st in skidpad, autocross, endurance and fuel economy", "Best driver, best design and best innovation"],
  },
  {
    year: "2017–19",
    event: "Go-Kart Design Challenge",
    car: "E117, our first electric go-kart",
    big: "1st",
    marks: ["Won the 6th and the 7th GKDC", "Seven trophies across those seasons"],
  },
  {
    year: "2016",
    event: "Supra SAE India",
    car: "Car 50",
    big: "13th",
    marks: ["13th overall in India"],
  },
  {
    year: "2015–16",
    event: "Supra SAE India",
    marks: ["Back at Supra, with a podium finish"],
  },
  {
    year: "2014",
    event: "Mini Baja",
    big: "3rd",
    marks: ["3rd place, after reworking the engine to meet Bharat Stage emission norms"],
  },
  {
    year: "2011",
    event: "Supra SAE India",
    marks: ["Our first Formula Student competition", "Covered in national press, interviews and publications"],
  },
  {
    year: "2010",
    event: "Baja SAE Asia",
    car: "Anshumat",
    big: "5th",
    marks: ["5th of 80 teams"],
  },
  {
    year: "2009",
    event: "Baja SAE India",
    car: "Yuyutsu",
    marks: ["20th of 59 teams"],
  },
  {
    year: "2009",
    event: "Hybrid vehicle",
    car: "Ananya",
    marks: ["India's first self-contained series hybrid vehicle"],
  },
  {
    year: "2007",
    event: "Baja",
    car: "Aswamedh",
    big: "7th",
    marks: ["7th of 29 teams"],
  },
  {
    year: "2006",
    event: "Baja SAE, Portland, USA",
    car: "Pushpak",
    marks: ["The first Indian team to race in Portland", "Chairman's Award"],
  },
  {
    year: "2005",
    event: "SAE India vehicle status",
    car: "Garuna",
    marks: ["India's first ATV to receive SAE India vehicle status from ARAI"],
  },
];

/** The top-three finishes, newest first. */
export const podiums = results.filter((r) => /^(1st|2nd|3rd)$/.test(r.big ?? ""));

// Where the cars have been shown off the track.
export const appearances: { date: string; title: string; text: string }[] = [
  { date: "Mar 2024", title: "Mindbend 2024, SVNIT", text: "A show run on campus at the institute's technical festival." },
  { date: "Mar 2024", title: "RIAC Startup Expo", text: "Tadit on display, our first electric car on the road." },
  { date: "Jan 2024", title: "Kari Motor Speedway, Coimbatore", text: "The team and the car at the Coimbatore circuit." },
  { date: "Jan 2023", title: "Research and Innovation Day, SVNIT", text: "The car and our work shown to the institute." },
  { date: "Dec 2022", title: "ISRO Space Show", text: "The car on show to visitors at the space show." },
  { date: "Nov 2022", title: "EV workshop with Sushil Reddy", text: "A workshop on electric vehicles, open to students across SVNIT." },
];

export const honoursPhotos = [
  { src: "/images/honours/track-car.webp", w: 1600, h: 900, alt: "The team's car on a track, with the team and a banner behind it" },
  { src: "/images/honours/track-team.webp", w: 1600, h: 1200, alt: "The team in matching shirts at a race track" },
  { src: "/images/honours/exhibit.webp", w: 1080, h: 1068, alt: "An exhibition stall with a car frame, parts and trophies" },
  { src: "/images/honours/stall-team.webp", w: 1600, h: 1200, alt: "Team members standing at an exhibition stall" },
];

// Partners. Current partners are typeset; earlier ones use their logos (mono by default, colour on hover).
// What each partner gives. confirm: the lines below are what the team is known to use from each company;
// the sponsorship team should check them, and fill in K. Girdharlal and Offside Works.
export type Partner = { name: string; gave: string; what: string; logo?: string };
export const currentPartners: Partner[] = [
  { name: "AGNI Motors", logo: "agni", gave: "Motors", what: "The electric motors that drive Ashwath's rear wheels." },
  { name: "SolidWorks", gave: "Design software", what: "CAD licences the whole car is designed and drawn in." },
  { name: "MathWorks", gave: "Simulation software", what: "MATLAB and Simulink licences for vehicle simulation and data work." },
  { name: "WhyPCB", gave: "Circuit boards", what: "Manufacturing of the printed circuit boards in the car's low-voltage electronics." },
  { name: "K. Girdharlal", gave: "Season support", what: "Backing for the 2026 season and the build of Ashwath." },
  { name: "Offside Works", gave: "Season support", what: "Backing for the 2026 season and the build of Ashwath." },
];

export type Logo = { slug: string; name: string; w: number; h: number };

export const partners2024: Logo[] = [
  { slug: "agni", name: "AGNI Motors", w: 480, h: 166 },
  { slug: "larsen", name: "Larsen & Toubro", w: 480, h: 99 },
  { slug: "maksteel", name: "MakSteel", w: 413, h: 200 },
  { slug: "anupam", name: "Anupam Rasayan", w: 306, h: 200 },
  { slug: "aether", name: "Aether Industries", w: 219, h: 150 },
  { slug: "ami", name: "Ami Organics", w: 306, h: 200 },
  { slug: "nanavati-toyota", name: "Nanavati Toyota", w: 480, h: 108 },
  { slug: "texfab", name: "Texfab", w: 480, h: 130 },
  { slug: "altret", name: "Altret", w: 294, h: 200 },
];

export const partnersEarlier: Logo[] = [
  { slug: "tata", name: "Tata", w: 228, h: 200 },
  { slug: "mahindra", name: "Mahindra", w: 220, h: 27 },
  { slug: "indian-oil", name: "Indian Oil", w: 201, h: 200 },
  { slug: "toyota", name: "Toyota", w: 250, h: 176 },
  { slug: "ktm", name: "KTM", w: 480, h: 191 },
  { slug: "ceat", name: "CEAT", w: 247, h: 73 },
  { slug: "apollo", name: "Apollo Tyres", w: 450, h: 77 },
  { slug: "jk-tyre", name: "JK Tyre", w: 480, h: 90 },
  { slug: "godrej", name: "Godrej", w: 320, h: 154 },
  { slug: "oyo", name: "OYO", w: 480, h: 166 },
  { slug: "gujcost", name: "Gujarat Council on Science and Technology", w: 200, h: 200 },
  { slug: "svnit-alumni", name: "SVNIT Alumni Association", w: 200, h: 200 },
  { slug: "gujtex", name: "Gujtex Engineering", w: 236, h: 200 },
  { slug: "vpower", name: "V-Power", w: 441, h: 200 },
  { slug: "enpro", name: "Enpro", w: 201, h: 200 },
  { slug: "prayosha", name: "Prayosha", w: 480, h: 115 },
  { slug: "sopan", name: "Sopan Group", w: 167, h: 162 },
];

export const partnerOffers: { title: string; text: string }[] = [
  { title: "On the car", text: "Your logo on the bodywork, photographed at every event and every unveiling." },
  { title: "On the team", text: "Your name on the team kit worn in the pits, on stage and on campus." },
  { title: "In front of engineers", text: "Access to students who design, build and test a race car, a year before they graduate." },
  { title: "In everything we publish", text: "Our social pages, this website and the reports we present to judges." },
];

// Join
export const joinSteps: { title: string; when: string; text: string }[] = [
  {
    title: "Written test",
    when: "One sitting",
    text: "Reasoning problems and a little physics, with the concept you need given in the question. You choose which questions to attempt, so how you trade effort against marks counts too.",
  },
  {
    title: "Interview",
    when: "About 40 minutes",
    text: "A panel of three team members. Interviews run over about five days, and the panel wants to see how you think through a problem you haven't seen before.",
  },
  {
    title: "Junior training",
    when: "Three to four weeks",
    text: "Hands-on training that takes you from zero to ready to work on the car, alongside the seniors building it.",
  },
];

export const joinNotes: { q: string; a: string }[] = [
  { q: "Do I need racing experience?", a: "No. You need to want to build something real and to keep at it when a part fails." },
  { q: "Which department should I pick?", a: "The one whose work you want to do every week. You will work with all of them anyway." },
  { q: "When does recruitment open?", a: "Once a year, announced on campus and on our social pages." },
];

// Next car
export const nextCar = {
  name: "DLC03",
  target: "Formula Bharat 2028",
  status: [
    { k: "Car", v: "DLC03, the car after Ashwath" },
    { k: "Target", v: "Formula Bharat 2028" },
    { k: "Battery pack", v: "A new pack, being built now" },
    { k: "Stage", v: "Design" },
  ],
};
