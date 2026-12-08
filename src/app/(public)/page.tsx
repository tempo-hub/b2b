import AboutSection from "@/components/public/AboutSection";
import CtaBannerSection from "@/components/public/CtaBannerSection";
import HeroSection from "@/components/public/HeroSection";
import HowItWorksSection from "@/components/public/HowItWorksSection";
import SolutionsSection from "@/components/public/SolutionsSection";
import WhyChooseSection from "@/components/public/WhyChooseSection";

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