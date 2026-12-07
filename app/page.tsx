import Navbar from "@/components/Navbar";
import HeroAboutStage from "@/components/HeroAboutStage";
import Hero from "@/components/Hero";
import About from "@/components/About";
import Skills from "@/components/Skills";
import ProjectGallery from "@/components/ProjectGallery";
import Contact from "@/components/Contact";
import Footer from "@/components/Footer";

export default function Home() {
  return (
    <div className="min-h-screen w-full">
      <Navbar />
      <main id="main">
        <HeroAboutStage>
          <Hero />
          <About />
          <Skills />
        </HeroAboutStage>
        <ProjectGallery />
        <Contact />
      </main>
      <Footer />
    </div>
  );
}
