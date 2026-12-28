import { Accordion } from "@/components/ui/Accordion";
import { faq } from "@/data/faq";
import { FadeIn } from "./FadeIn";
import { SectionHeading } from "./SectionHeading";

export function Faq() {
  return (
    <section id="faq" data-orb-section data-orb-dim data-orb-free className="-scroll-mt-10 px-4 pt-14 pb-28 lg:px-10">
      <div className="mx-auto max-w-[50rem]">
        <SectionHeading entrance="unfold" strong="questions.">
          Frequently asked
        </SectionHeading>
        <FadeIn className="mt-12">
          <Accordion items={faq} />
        </FadeIn>
      </div>
    </section>
  );
}
