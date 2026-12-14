import type { Metadata } from "next";
import AboutSection from "@/components/public/AboutSection";
import CtaBannerSection from "@/components/public/CtaBannerSection";
import HeroSection from "@/components/public/HeroSection";
import HowItWorksSection from "@/components/public/HowItWorksSection";
import SolutionsSection from "@/components/public/SolutionsSection";
import WhyChooseSection from "@/components/public/WhyChooseSection";

export const metadata: Metadata = {
  title: "Cab Booking Platform for Travel Agents",
  description:
    "Book reliable inter-city, one-way, round-trip, airport, and local cabs across 2,000+ Indian cities. Get confirmed rides and GST invoices with B2B Cab.",
  keywords: [
    "B2B cab booking platform",
    "travel agent cab booking",
    "inter-city taxi India",
    "one-way cab booking",
    "round-trip cab booking",
    "airport transfers India",
    "local cab rental",
  ],
};

export default function HomePage() {
  return (
    <>
      <HeroSection />
      <HowItWorksSection />

      <AboutSection />
      {/* Next home page sections go here */}
        <WhyChooseSection />

        <SolutionsSection />

        <CtaBannerSection />
    </>
  );
}