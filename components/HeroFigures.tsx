// The team in four numbers, right under the home hero. Every value is worked out from the
// site's own data, so it stays right as results, cars and members are added.
import CountUp from "@/components/CountUp";
import { team } from "@/lib/crew";
import { earlierCars } from "@/lib/garage";
import { results } from "@/lib/pages";

const FOUNDED = 2005;
const podiums = results.filter((r) => ["1st", "2nd", "3rd"].includes(r.big ?? "")).length;

const figures = [
  { value: new Date().getFullYear() - FOUNDED, label: `Years of racing, since ${FOUNDED}` },
  { value: earlierCars.length + 2, label: "Cars in our garage" }, // the earlier cars, Tadit and Ashwath
  { value: podiums, label: "Podium finishes" },
  { value: team.length, label: "Students in the 2026–27 team" },
];

export default function HeroFigures() {
  return (
    <section className="hfigs" aria-label="Phoenix Racing in numbers">
      <dl className="wrap hfigs-row">
        {figures.map((f) => (
          <div key={f.label}>
            <dt>{f.label}</dt>
            <dd>
              <CountUp value={f.value} />
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
