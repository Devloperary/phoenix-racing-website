// Members shown on The Crew page, grouped by department.
// From the team's website form (Aug and Dec 2026): U24 members by department, U23 seniors in the advisory committee.
// photo: file name in public/images/crew/ (600 × 750). Leave it out to show initials.

export type Member = {
  name: string;
  department: string; // a name from `departments` in lib/site.ts, or "Advisory committee"
  area?: string; // advisory committee only: the part of the car they come from
  position?: string;
  photo?: string;
  instagram?: string;
  linkedin?: string;
};

// an empty handle gives no link, so no button shows
const ig = (h: string) => (h ? `https://www.instagram.com/${h}` : undefined);
const li = (h: string) => (h ? `https://www.linkedin.com/in/${h}` : undefined);

export const members: Member[] = [
  {
    name: "Omkar Tawande",
    photo: "omkar-tawande.webp",
    department: "Vehicle Dynamics",
    position: "Captain and CTO",
    instagram: ig("omkar_t00"),
    linkedin: li("omkar-tawande-106b55246"),
  },
  {
    name: "Rishabh Hans",
    photo: "rishabh-hans.webp",
    department: "Suspension & Steering",
    position: "Co-Chairperson",
    instagram: ig("rishhoffline"),
  },
  {
    name: "Rudraksh Nautiyal",
    photo: "rudraksh-nautiyal.webp",
    department: "Powertrain",
    position: "Co-Chairperson",
    linkedin: "https://surl.li/tqhndp",
  }, // short link as given in the form
  {
    name: "Nisha Karade",
    photo: "nisha-karade-2.webp",
    department: "LV & Safety",
    position: "Head of Operations",
    instagram: ig("nishaa__776"),
    linkedin: li("nisha-karade-245256328"),
  },
  {
    name: "Harsh Gambhava",
    photo: "harsh-gambhava.webp",
    department: "Accumulator & HV",
    position: "Electrical Head",
    instagram: ig("harsh_patel5022"),
    linkedin: li("harsh-gambhava-29b254328"),
  },
  {
    name: "Darsh Patel",
    photo: "darsh-patel-2.webp",
    department: "Powertrain",
    position: "Treasurer",
    instagram: ig("darsh_patel247"),
    linkedin: li("darsh-patel-484255349"),
  },
  {
    name: "Krisha Shilodre",
    photo: "krisha-shilodre.webp",
    department: "Suspension & Steering",
    position: "Media Head",
    instagram: ig("krishaaacoree"),
    linkedin: li("krisha-shilodre-997310333"),
  },
  {
    name: "Mandar Barge (Min verstappen)",
    photo: "mandar-barge-3.webp",
    department: "Chassis",
    position: "Manufacturing Head",
    instagram: ig("almost_almond"),
    linkedin: li("mandar-barge-40611227b"),
  },
  {
    name: "Manan Parmar",
    photo: "manan-parmar.webp",
    department: "Accumulator & HV",
    position: "Marketing Head",
    instagram: ig("manan_parmar23"),
    linkedin: li("manan-parmar-a0aab3341"),
  },
  {
    name: "G. Ajay",
    photo: "g-ajay.webp",
    department: "Suspension & Steering",
    position: "Mechanical Technical Lead",
    instagram: ig("the_name__is__ajay"),
    linkedin: li("g-ajay-69a631396"),
  },
  {
    name: "Yug Patel",
    photo: "yug-patel.webp",
    department: "Accumulator & HV",
    position: "Electrical Safety Officer",
    instagram: ig("patel_yug_2607"),
    linkedin: li("yug-patel-5aa617328"),
  },
  {
    name: "Ary Patel",
    photo: "ary-patel.webp",
    department: "Accumulator & HV",
    position: "Developer",
    instagram: ig("patel_ary_10"),
    linkedin: li("arya-patel-142790378"),
  },
  {
    name: "Jeet Jethva",
    photo: "jeet-jethva-2.webp",
    department: "Accumulator & HV",
    instagram: ig("jeetjethva18"),
    linkedin: li("jeet-jethva-b972a836b"),
  },
  {
    name: "Mehul Tak",
    photo: "mehul-tak.webp",
    department: "Accumulator & HV",
    instagram: ig("mehultak17"),
    linkedin: li("mehul-tak-90351931b"),
  },
  {
    name: "Neha S",
    photo: "neha-s.webp",
    department: "LV & Safety",
    linkedin: li("neha-s-a76b3b368"),
  },
  {
    name: "Yug Rohit",
    photo: "yug-rohit.webp",
    department: "Electronics & DAQ",
    instagram: ig("yugrohit__"),
    linkedin: li("yug-rohit-520ab9347"),
  },
  {
    name: "Mohd Sawez",
    photo: "mohd-sawez.webp",
    department: "Chassis",
    instagram: ig("sawez.saifi_"),
    linkedin: li("mohd-sawez-923007328"),
  },
  {
    name: "Sumit Mishra",
    photo: "sumit-mishra.webp",
    department: "Suspension & Steering",
    linkedin: li("mishra-sumit-706700328"),
  },
  {
    name: "Kenish Tandel",
    photo: "kenish-tandel.webp",
    department: "Suspension & Steering",
    instagram: ig("art_of_tandel"),
    linkedin: li("kenish-tandel-803b2231a"),
  },
  {
    name: "Abhishek Kumar Bhagat",
    photo: "abhishek-bhagat.webp",
    department: "Suspension & Steering",
    instagram: ig("abhis.hek_bhagat"),
    linkedin: li("abhishek-bhagat-685a8927b"),
  },
  {
    name: "Nikhil Upadhyay",
    photo: "nikhil-upadhyay.webp",
    department: "Brakes",
    instagram: ig("nikhil_pandit_9372"),
    linkedin: li("nikhil-upadhyay-316bb037a"),
  },
  {
    name: "Harshadkumar Savani",
    photo: "harshadkumar-savani.webp",
    department: "Accumulator & HV",
    instagram: ig("h_s_savani"),
    linkedin: li("harsh-savani-663778328"),
  },
  {
    name: "Karan Gambhol",
    photo: "karan-gambhol.webp",
    department: "Suspension & Steering",
    position: "",
    instagram: ig("thesmarty.guy"),
    linkedin: li("karan-gambhol"),
  },
  {
    name: "Ekansh Rana",
    photo: "ekansh-rana.webp",
    department: "Vehicle Dynamics",
    linkedin: li("ekansh-rana-553144417"),
  }, // no Instagram

  // seniors (U23)
  {
    name: "Vraj Asmaniwala",
    photo: "vraj-asmaniwala.webp",
    department: "Advisory committee",
    area: "Brakes",
    position: "Former Vice-Captain",
    instagram: ig("vraj_asmaniwala"),
    linkedin: li("vraj-asmaniwala-a3a4a0290"),
  },
  {
    name: "Shrutika Patil",
    photo: "shrutika-patil.webp",
    department: "Advisory committee",
    area: "Mechanical",
    position: "Former Mechanical Lead",
    instagram: ig("_shrutika_2005"),
    linkedin: li("shrutika-patil-mech"),
  },
  {
    name: "Devam Shah",
    photo: "devam-shah.webp",
    department: "Advisory committee",
    area: "Electrical",
    position: "Former Electrical System Head",
    instagram: ig("shahdevam2507"),
    linkedin: li("shahdevam2507"),
  },
  {
    name: "Sonali Rathore",
    photo: "sonali-rathore.webp",
    department: "Advisory committee",
    area: "Suspension & Steering",
    position: "Former Co-Chairperson",
    instagram: ig("sonali_rathore175"),
    linkedin: li("sonali-rathore-735b13296"),
  },
  {
    name: "Jacob P Manimuri",
    photo: "jacob-manimuri.webp",
    department: "Advisory committee",
    area: "Powertrain",
    position: "Former Treasurer",
    linkedin: li("jacob-p-manimuri-195570297"),
  },
  {
    name: "Dhruvi Sarvaiya",
    photo: "dhruvi-sarvaiya.webp",
    department: "Advisory committee",
    area: "Mechanical",
    position: "Former Marketing Head",
    instagram: ig("_dhruvisarvaiya_"),
    linkedin: li("dhruvi-sarvaiya-46164427a"),
  },
  {
    name: "Divyesh Dhandhukiya",
    photo: "divyesh-dhandhukiya.webp",
    department: "Advisory committee",
    area: "Electrical",
    position: "Former Electrical Safety Officer",
    instagram: ig("this_is__divyesh"),
    linkedin: li("dvs18"),
  },
  {
    name: "Yash Gohil",
    photo: "yash-gohil.webp",
    department: "Advisory committee",
    area: "Electrical",
    position: "Former Driver",
    instagram: ig("yash.xi0"),
    linkedin: li("yash-gohil-a874b941b"),
  },
  {
    name: "Stavan Vasavada",
    photo: "stavan-vasavada.webp",
    department: "Advisory committee",
    area: "Powertrain",
    instagram: ig("stavanvasavada"),
    linkedin: li("stavan-vasavada-105982346"),
  },
  {
    name: "Pujan Kapadia",
    photo: "pujan-kapadia.webp",
    department: "Advisory committee",
    area: "Electrical",
    instagram: ig("pujankapadia137"),
    linkedin: li("pujankapadia"),
  },
  {
    name: "Tanmay Vagadia",
    photo: "tanmay-vagadia.webp",
    department: "Advisory committee",
    area: "Electrical",
    instagram: ig("thenmen_"),
    linkedin: li("tanmayvagadia"),
  },
  {
    name: "James Jesvin T",
    photo: "james-jesvin.webp",
    department: "Advisory committee",
    area: "Brakes",
    linkedin: li("james-jesvin-t"),
  },
];

// Derived from the list above, so every count on the site follows the data.
export const ADVISORY = "Advisory committee";
export const team = members.filter((m) => m.department !== ADVISORY);
export const advisory = members.filter((m) => m.department === ADVISORY);
export const teamDepartments = new Set(team.map((m) => m.department)).size;
