import ReadingProgress from "@/components/ui/ReadingProgress";
import Navbar from "@/components/layout/Navbar";
import HeroSection from "@/components/sections/HeroSection";
import AboutSection from "@/components/sections/AboutSection";
import SkillsSection from "@/components/sections/SkillsSection";
import JourneySection from "@/components/sections/JourneySection";
import ProjectsSection from "@/components/sections/ProjectsSection";
import CertificatesSection from "@/components/sections/CertificatesSection";
import AmbitionsSection from "@/components/sections/AmbitionsSection";
import ServicesSection from "@/components/sections/ServicesSection";
import WorkPrinciplesSection from "@/components/sections/WorkPrinciplesSection";
import TestimonialsSection from "@/components/sections/TestimonialsSection";
import BlogSection from "@/components/sections/BlogSection";
import ArticlesSection from "@/components/sections/ArticlesSection";
import ContactSection from "@/components/sections/ContactSection";
import Footer from "@/components/layout/Footer";
import FloatingWhatsApp from "@/components/ui/FloatingWhatsApp";
import PortfolioAssistant from "@/components/ui/PortfolioAssistant";
import BackToTop from "@/components/ui/BackToTop";
import Toast from "@/components/ui/Toast";

export const revalidate = 300;

export default function HomePage() {
  return (
    <>
      <ReadingProgress />
      <Navbar />
      <main>
        <HeroSection />
        <AboutSection />
        <SkillsSection />
        <JourneySection />
        <ProjectsSection />
        <CertificatesSection />
        <AmbitionsSection />
        <ServicesSection />
        <WorkPrinciplesSection />
        <TestimonialsSection />
        <BlogSection />
        <ArticlesSection />
        <ContactSection />
      </main>
      <Footer />
      <FloatingWhatsApp />
      <PortfolioAssistant />
      <BackToTop />
      <Toast />
    </>
  );
}
