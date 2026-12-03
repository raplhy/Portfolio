import Navbar from "@/components/Navbar";
import HeroAboutStage from "@/components/HeroAboutStage";
import Hero from "@/components/Hero";
import About from "@/components/About";
import Skills from "@/components/Skills";
import ProjectGallery from "@/components/ProjectGallery";
import Contact from "@/components/Contact";
import Footer from "@/components/Footer";
import GyroscopeCursor from "@/components/gyroscope-cursor";

export default function Home() {
  return (
    <GyroscopeCursor
      color="#C8102E"
      outlineColor="#FFFFFF"
      size={24}
      outlineWidth={2.5}
      shadow={0.6}
      turn={1}
      turnSpeed={1.2}
      overshoot={0.4}
      stretch={0.4}
      settle={0.45}
      restAngle={-45}
      className="min-h-screen w-full"
    >
      <Navbar />
      <main id="main">
        <HeroAboutStage>
          <Hero />
          <About />
        </HeroAboutStage>
        <Skills />
        <ProjectGallery />
        <Contact />
      </main>
      <Footer />
    </GyroscopeCursor>
  );
}
