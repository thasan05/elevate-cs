import { Hero } from "@/components/sections/Hero";
import { About } from "@/components/sections/About";
import { Initiatives } from "@/components/sections/Initiatives";
import { Events } from "@/components/sections/Events";
import { News } from "@/components/sections/News";
import { Team } from "@/components/sections/Team";
import { Impact } from "@/components/sections/Impact";
import { Testimonials } from "@/components/sections/Testimonials";
import { CTA } from "@/components/sections/CTA";
import { Footer } from "@/components/sections/Footer";

export default function HomePage() {
  return (
    <>
      <Hero />

      {/* Section divider */}
      <div className="section-divider" />

      <About />

      <div className="section-divider" />

      <Initiatives />

      <div className="section-divider" />

      <Events />

      <div className="section-divider" />

      <News />

      <div className="section-divider" />

      <Team />

      <div className="section-divider" />

      <Impact />

      <div className="section-divider" />

      <Testimonials />

      <div className="section-divider" />

      <CTA />

      <Footer />
    </>
  );
}
