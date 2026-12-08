import Intro from "@/components/Intro";
import ControlStrip from "@/components/nav/ControlStrip";
import ChromeEffects from "@/components/chrome/ChromeEffects";
import { ChromeDefs } from "@/components/chrome/Bits";
import Hero from "@/components/sections/Hero";
import About from "@/components/sections/About";
import Projects from "@/components/sections/Projects";
import Skills from "@/components/sections/Skills";
import Experience from "@/components/sections/Experience";
import Contact from "@/components/sections/Contact";
import SparkleTrail from "@/components/y2k/SparkleTrail";
import Tape from "@/components/y2k/Tape";
import ScrollWorld from "@/components/y2k/ScrollWorld";
import { site } from "@/content/site";

export default function Home() {
  return (
    <>
      <a href="#about" className="skip-link">
        Skip to content
      </a>
      <ChromeDefs />
      <Intro />
      <ControlStrip />
      <ScrollWorld />
      <main className="world-main">
        <Hero />
        <About />
        <Projects />
        <div className="tape-slot">
          <Tape items={site.skills.flatMap((g) => g.items.map((i) => i.name))} tone="chrome" tilt={2} speed={60} reverse />
        </div>
        <Skills />
        <Experience />
        <div className="tape-slot">
          <Tape items={["say hi", "leave a message", site.cardTitle, "online now"]} tone="plum" tilt={-2} speed={30} />
        </div>
        <Contact />
      </main>
      <ChromeEffects />
      <SparkleTrail />
    </>
  );
}
