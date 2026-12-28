import { BuiltFor } from "@/components/marketing/BuiltFor";
import { Capabilities } from "@/components/marketing/capabilities/Capabilities";
import { ClosingScene } from "@/components/marketing/closing/ClosingScene";
import { ProductDemo } from "@/components/marketing/demo/ProductDemo";
import { Faq } from "@/components/marketing/Faq";
import { Hero } from "@/components/marketing/Hero";
import { IntroEnd } from "@/components/marketing/IntroEnd";
import { MobileApp } from "@/components/marketing/mobile/MobileApp";
import { OrbStage } from "@/components/marketing/OrbStage";
import { Pricing } from "@/components/marketing/pricing/Pricing";
import { ProblemStatement } from "@/components/marketing/ProblemStatement";
import { ProductSection } from "@/components/marketing/ProductSection";
import { SiteFooter } from "@/components/marketing/SiteFooter";
import { SiteNav } from "@/components/marketing/SiteNav";
import { ThreeSteps } from "@/components/marketing/steps/ThreeSteps";
import { Testimonials } from "@/components/marketing/Testimonials";

export default function HomePage() {
  return (
    <>
      <IntroEnd />
      <SiteNav />
      <main id="main" tabIndex={-1} className="outline-none">
        <OrbStage>
          <Hero />
          <ProductSection />
          <ProblemStatement />
          <BuiltFor />
          <Capabilities />
          <ThreeSteps />
          <ProductDemo />
          <MobileApp />
          <Testimonials />
          <Pricing />
          <Faq />
        </OrbStage>
        {/* From here a solid background covers the fixed orb. -mt-px closes the
            hairline gap it would show through, and the strip on top fades the
            orb out instead of cutting it. */}
        <div className="relative -mt-px bg-background before:pointer-events-none before:absolute before:inset-x-0 before:bottom-full before:h-28 before:bg-linear-to-b before:from-transparent before:to-background">
          <ClosingScene />
        </div>
      </main>
      <div className="relative -mt-px bg-background">
        <SiteFooter />
      </div>
    </>
  );
}
