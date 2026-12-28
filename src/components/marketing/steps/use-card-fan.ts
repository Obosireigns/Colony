import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useEffect, type RefObject } from "react";
import { inTurn } from "@/lib/in-turn";
import { DECK_QUERY, STACK_QUERY } from "@/lib/stack-query";

/**
 * Three cards arrive in a heap and open into a fan as the section slides in.
 * The next screen of scrolling straightens the fan into a row, which is where
 * the cards sit in the layout. On phones the row is a column.
 */
export function useCardFan(sectionRef: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    return inTurn(() => {
      gsap.registerPlugin(ScrollTrigger);
      const media = gsap.matchMedia(section);

      const open = (isColumn: boolean) => {
        const cards = gsap.utils.toArray<HTMLElement>("[data-step]", section);
        const spacing = () =>
          isColumn
            ? cards[1].offsetTop - cards[0].offsetTop
            : cards[1].offsetLeft - cards[0].offsetLeft;
        /* The outer cards hang lower in the row. A column has no room beside it,
           so there they only turn, and a little less. */
        const lean = (side: number, amount: number) =>
          isColumn ? 0 : Math.abs(side) * amount * window.innerHeight;
        const along = isColumn ? "y" : "x";
        const across = isColumn ? "x" : "y";
        const turn = isColumn ? -0.7 : 1;

        /* From 0 to 1 the section slides in, from 1 to 2 it stays in place. */
        const timeline = gsap.timeline({
          scrollTrigger: {
            trigger: section,
            start: "top bottom",
            end: "bottom bottom",
            scrub: 0.3,
            invalidateOnRefresh: true,
          },
        });

        cards.forEach((card, index) => {
          /* -1 for the first card, 0 for the middle one, 1 for the last. */
          const side = index - 1;
          timeline
            .fromTo(
              card,
              {
                [along]: () => -side * spacing() * 0.96,
                [across]: () => lean(side, 0.02),
                rotation: side * 3 * turn,
              },
              {
                [along]: () => -side * spacing() * 0.1,
                [across]: () => lean(side, 0.05),
                rotation: side * 5.5 * turn,
                duration: 0.5,
                ease: "power2.out",
              },
              0.5,
            )
            .to(card, { x: 0, y: 0, rotation: 0, duration: 1, ease: "none" }, 1);
        });
      };
      media.add(STACK_QUERY, () => open(false));
      media.add(DECK_QUERY, () => open(true));

      return () => media.revert();
    });
  }, [sectionRef]);
}
