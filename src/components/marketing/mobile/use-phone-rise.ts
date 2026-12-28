import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useEffect, type RefObject } from "react";
import { inTurn } from "@/lib/in-turn";
import { PINNED_QUERY } from "@/lib/stack-query";

/** The phones rise as the section slides in, the outer two from further down. */
export function usePhoneRise(sectionRef: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    return inTurn(() => {
      gsap.registerPlugin(ScrollTrigger);
      const media = gsap.matchMedia(section);

      media.add(PINNED_QUERY, () => {
        gsap.utils.toArray<HTMLElement>("[data-phone]").forEach((phone, index) => {
          gsap.from(phone, {
            y: () => window.innerHeight * [0.55, 0.2, 0.75][index],
            ease: "power1.out",
            scrollTrigger: {
              trigger: section,
              start: "top bottom",
              end: "top top",
              scrub: 0.4,
              invalidateOnRefresh: true,
            },
          });
        });
      });

      return () => media.revert();
    });
  }, [sectionRef]);
}
