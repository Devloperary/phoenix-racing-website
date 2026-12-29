// The Garage (/garage): the 3D Ashwath turning on its own, then the stage of every earlier car, then how a car gets built.
import { ArrowRight } from "lucide-react";
import CarStage from "@/components/CarStage";
import Story3D from "@/components/story3d/Story3D";
import { garageSteps } from "@/lib/site";
import { garageStory } from "@/lib/story3d";

function Opening() {
  return (
    <div className="go">
      <header>
        <h1 id="garage-3d-t">The Garage</h1>
        <p>Ashwath, and the cars before it.</p>
      </header>
      <div className="go-car">
        <div>
          <p className="go-tag">Current car</p>
          <h2>Ashwath</h2>
          <p className="go-kind">Electric Formula Student car, built in 2025–26. EV-15 at Supra SAE India 2026.</p>
        </div>
        <a href="/ashwath" className="btn-go">
          <span>Explore Ashwath</span>
          <i aria-hidden="true">
            <ArrowRight size={24} strokeWidth={2.2} />
          </i>
        </a>
      </div>
    </div>
  );
}

export default function GarageParts() {
  return (
    <>
      <Story3D story={garageStory} opening={<Opening />} />
      <div className="gr-rest">
        <CarStage />

        {/* how every one of them got built */}
        <section className="band garage gr-how" aria-labelledby="gr-how">
          <div className="wrap">
            <h2 id="gr-how" className="h2">
              How each car gets built
            </h2>
            <p className="lede">Every season goes through the same six stages.</p>
            <ol className="steps">
              {garageSteps.map((s) => (
                <li key={s.title}>
                  <h3>{s.title}</h3>
                  <p>{s.text}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>
      </div>
    </>
  );
}
