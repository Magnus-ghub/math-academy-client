// app/(public)/page.tsx
import CTASection from "@/components/home/CTASection";
import HeroSection from "@/components/home/HeroSection";
import SuccessStoriesSection from "@/components/home/SuccessStoriesSection";
import TestimonialsSection from "@/components/home/TestimonialsSection";
import TeachersSection from "@/components/home/TeachersSection";
import AuthorSection from "@/components/home/AuthorSection";
import TestTypesSection from "@/components/home/TestTypesSection";
import BookSection from "@/components/home/BookSection";
import HowItWorksSection from "@/components/home/HowItWorksSection";
import FAQSection from "@/components/home/FAQSection";
import EventsSection from "@/components/home/EventsSection";
import ClickPartnerSection from "@/components/home/ClickPartnerSection";
import FeaturesSection from "@/components/home/FeaturesSection";
import MobileStickyCTA from "@/components/home/MobileStickyCTA";
import MiniTestSection from "@/components/home/MiniTestSection";
import { LandingMotion } from "@/components/home/Reveal";
import ScrollStage from "@/components/home/ScrollStage";

export default function HomePage() {
  return (
    <LandingMotion>
      {/* Fonlar globals.css'dagi .landing-sections qoidasi bilan navbatlanadi,
          bo'limlar orasidagi 3D o'tish ScrollStage'da */}
      <ScrollStage>
        <HeroSection />
        <TestTypesSection />
        <MiniTestSection />
        <HowItWorksSection />
        <FeaturesSection />
        <AuthorSection />
        <SuccessStoriesSection />
        <TeachersSection />
        <BookSection />
        <TestimonialsSection />
        <EventsSection />
        <ClickPartnerSection />
        <FAQSection />
        <CTASection />
      </ScrollStage>
      <MobileStickyCTA />
    </LandingMotion>
  );
}
