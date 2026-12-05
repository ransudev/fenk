import Intro from "@/components/Intro";
import IdCard from "@/components/card/IdCard";
import { About, Experience, Footer, Links, Projects, Skills } from "@/components/sections/Sections";
import SparkleTrail from "@/components/y2k/SparkleTrail";
import styles from "./page.module.css";

export default function Home() {
  return (
    <>
      <Intro />
      <main>
        <section className={styles.hero}>
          <div className="rise">
            <IdCard />
          </div>
          <a href="#about" className={`${styles.scroll} rise`} style={{ "--rise-delay": "0.5s" } as React.CSSProperties}>
            scroll
            <span aria-hidden="true">↓</span>
          </a>
        </section>
        <div className="rise" style={{ "--rise-delay": "0.3s" } as React.CSSProperties}>
          <About />
          <Projects />
          <Skills />
          <Experience />
          <Links />
          <Footer />
        </div>
      </main>
      <SparkleTrail />
    </>
  );
}
