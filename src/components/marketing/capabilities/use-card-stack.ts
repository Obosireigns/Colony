import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useEffect, type RefObject } from "react";
import { inTurn } from "@/lib/in-turn";
import { PINNED_QUERY } from "@/lib/stack-query";

/**
 * Slides cards 02 to 04 up over the first, one for each screen of scrolling,
 * while the section stays in place. The stack starts lower, so the first card
 * is level with the text, and each new card pushes it up to stay centred.
 */
export function useCardStack(sectionRef: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    return inTurn(() => {
      gsap.registerPlugin(ScrollTrigger);
      const media = gsap.matchMedia(section);

      media.add(PINNED_QUERY, () => {
        const cards = gsap.utils.toArray<HTMLElement>("[data-card]", section);
        const timeline = gsap.timeline({
          defaults: { ease: "none", duration: 1 },
          scrollTrigger: {
            trigger: section,
            start: "top top",
            end: "bottom bottom",
            scrub: true,
            invalidateOnRefresh: true,
          },
        });
        /* The space kept free for the cards still to come. */
        const freeSpace = () =>
          cards[cards.length - 1].offsetTop - cards[0].offsetTop;
        timeline.fromTo(
          "[data-card-stack]",
          { y: () => freeSpace() / 2 },
          { y: 0, duration: cards.length - 1 },
          0,
        );
        cards.slice(1).forEach((card, index) => {
          timeline.fromTo(
            card,
            { y: () => window.innerHeight },
            { y: 0 },
            index,
          );
        });
      });

      return () => media.revert();
    });
  }, [sectionRef]);
}
