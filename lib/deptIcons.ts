// One Lucide icon per department, shared by the Crew page orbit and the home crew card.
import type { LucideIcon } from "lucide-react";
import { BatteryCharging, Briefcase, Cog, Cpu, Disc3, Frame, LifeBuoy, ShieldCheck, Spline, Users, Wrench } from "lucide-react";

const ICONS: Record<string, LucideIcon> = {
  Powertrain: Cog,
  "Accumulator & HV": BatteryCharging,
  "LV & Safety": ShieldCheck,
  Chassis: Frame,
  "Vehicle Dynamics": Spline,
  "Suspension & Steering": LifeBuoy,
  Brakes: Disc3,
  "Electronics & DAQ": Cpu,
  Manufacturing: Wrench,
  Business: Briefcase,
};

export const deptIcon = (name: string): LucideIcon => ICONS[name] ?? Users;

// the value used in /crew?dept=… links
export const deptSlug = (name: string) => name.toLowerCase().replace(/&/g, "and").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
