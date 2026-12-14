import Preloader from "@/components/Preloader";
import Hero from "@/components/Hero";
import HeroFigures from "@/components/HeroFigures";
import Sections from "@/components/Sections";

export default function Home() {
  return (
    <>
      <Preloader />
      <main id="main">
        <Hero />
        <HeroFigures />
        <Sections />
      </main>
    </>
  );
}
