import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useEffect, type RefObject } from "react";
import { inTurn } from "@/lib/in-turn";
import { DECK_QUERY, STACK_QUERY } from "@/lib/stack-query";

/* How long an orb takes from one card to the next, in seconds. */
const TRAVEL = 0.8;

/**
 * Plays once the cards stand in a row: an orb leaves the first card, the
 * second card turns it into three, and those travel on to the third. Each
 * icon lights up when it is reached. Swiping back to the fan rewinds it.
 */
export function useStepRelay(sectionRef: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    return inTurn(() => {
      gsap.registerPlugin(ScrollTrigger);
      const media = gsap.matchMedia(section);

      const relay = (isColumn: boolean) => {
        const along = isColumn ? "y" : "x";
        const grow = isColumn ? "scaleY" : "scaleX";
        const icons = gsap.utils.toArray<HTMLElement>("[data-step-icon]", section);
        const links = gsap.utils.toArray<HTMLElement>("[data-link]", section);

        const timeline = gsap.timeline({ paused: true });

        const light = (icon: HTMLElement, at: number) => {
          timeline
            .fromTo(
              icon.querySelector("[data-step-icon-lit]"),
              { opacity: 0 },
              { opacity: 1, duration: 0.35, ease: "power1.out" },
              at,
            )
            .fromTo(
              icon,
              { scale: 1 },
              {
                scale: 1.1,
                duration: 0.2,
                ease: "power2.out",
                yoyo: true,
                repeat: 1,
              },
              at,
            );
        };

        light(icons[0], 0);
        let start = 0.3;
        links.forEach((link, index) => {
          const orbs = gsap.utils.toArray<HTMLElement>("[data-link-orb]", link);
          timeline.fromTo(
            link.querySelector("[data-link-line]"),
            { [grow]: 0 },
            { [grow]: 1, duration: TRAVEL, ease: "power2.inOut" },
            start,
          );
          /* The orb nearest to the next card leads the way. */
          orbs.reverse().forEach((orb, order) => {
            const leaves = start + order * 0.16;
            timeline
              .fromTo(
                orb,
                { [along]: () => -distanceAlong(orb, link, isColumn) },
                { [along]: 0, duration: TRAVEL, ease: "power2.inOut" },
                leaves,
              )
              .fromTo(
                orb,
                { scale: 0 },
                { scale: 1, duration: 0.25, ease: "power2.out" },
                leaves,
              );
          });
          light(icons[index + 1], start + TRAVEL - 0.1);
          start += TRAVEL + 0.35;
        });

        ScrollTrigger.create({
          trigger: section,
          /* Just before the row is fully straight. */
          start: () => `bottom bottom+=${window.innerHeight * 0.08}`,
          /* Measure again, then run to the end and back without showing it, so
             every icon and orb starts from its "off" state. */
          onRefresh: () => {
            const progress = timeline.progress();
            timeline.invalidate().progress(1, true).progress(0, true);
            timeline.progress(progress, true);
          },
          onEnter: () => timeline.timeScale(1).play(),
          onLeaveBack: () => timeline.timeScale(5).reverse(),
        });
      };
      media.add(STACK_QUERY, () => relay(false));
      media.add(DECK_QUERY, () => relay(true));

      return () => media.revert();
    });
  }, [sectionRef]);
}

/** How far an orb is from the start of its line. */
function distanceAlong(
  orb: HTMLElement,
  link: HTMLElement,
  isColumn: boolean,
) {
  const place = isColumn ? "offsetTop" : "offsetLeft";
  const group = orb.offsetParent as HTMLElement;
  return orb[place] + (group === link ? 0 : group[place]);
}
