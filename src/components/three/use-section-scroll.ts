import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useEffect, useRef, type RefObject } from "react";
import { Quaternion, Vector3 } from "three";
import { inTurn } from "@/lib/in-turn";
import { createSectionSteps } from "./section-steps";

const X_AXIS = new Vector3(1, 0, 0);
const Y_AXIS = new Vector3(0, 1, 0);

/** The ring's half turns, in order: right, up, left, down, then again. */
const turns = [
  { axis: Y_AXIS, direction: 1 },
  { axis: X_AXIS, direction: -1 },
  { axis: Y_AXIS, direction: -1 },
  { axis: X_AXIS, direction: 1 },
];

const step = new Quaternion();

const isFree = (section: HTMLElement) => section.matches("[data-orb-free]");

/** Combines the flips so far into one rotation, each on top of the last. */
export function applyFlips(target: Quaternion, flips: number[]) {
  target.identity();
  flips.forEach((progress, index) => {
    const { axis, direction } = turns[index % turns.length];
    step.setFromAxisAngle(axis, Math.PI * direction * progress);
    target.premultiply(step);
  });
}

/**
 * Links the sections to scrolling. Each time a new [data-orb-section] slides
 * in, the ring makes one flip, and one swipe moves one section, apart from the
 * [data-orb-free] ones. Returns how far each flip has got, from 0 to 1.
 */
export function useSectionScroll(trackRef: RefObject<HTMLElement | null>) {
  const flips = useRef<number[]>([]);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;

    gsap.registerPlugin(ScrollTrigger);
    const values = flips.current;
    const sections = gsap.utils.toArray<HTMLElement>(
      "[data-orb-section]",
      track,
    );

    /* Each part is undone by itself when the orb goes away. */
    const animate = (setUp: () => void) =>
      inTurn(() => {
        const context = gsap.context(setUp, track);
        return () => context.revert();
      });

    const removeFlips = animate(() => {
      sections.slice(1).forEach((section, index) => {
        values[index] = 0;
        gsap.to(values, {
          [index]: 1,
          ease: "power1.inOut",
          scrollTrigger: {
            trigger: section,
            /* Free sections can be shorter than the screen. Their flip ends
               sooner, so it is over before the next one begins. */
            ...(isFree(section)
              ? { start: "top 80%", end: "top 30%" }
              : { start: "top bottom", end: "top top" }),
            /* The ring takes a moment to catch up, which keeps it smooth. */
            scrub: 0.5,
          },
        });
      });
    });

    const removeHero = animate(() => {
      /* The wordmark leaves letter by letter, ahead of the page. */
      gsap
        .timeline({
          scrollTrigger: {
            trigger: sections[0],
            start: "top top",
            end: "bottom top",
            scrub: 0.3,
            invalidateOnRefresh: true,
          },
        })
        .to("[data-hero-copy]", { opacity: 0, duration: 0.25 }, 0)
        .to(
          "[data-hero-letter]",
          {
            y: () => -window.innerHeight * 0.7,
            duration: 0.55,
            stagger: 0.05,
            ease: "power2.in",
          },
          0,
        )
        /* Fills the timeline up to 1, so the letters are gone early. */
        .set({}, {}, 1);

      gsap.from("[data-product-window]", {
        scale: 0.9,
        ease: "power1.out",
        scrollTrigger: {
          trigger: "[data-product-window]",
          start: "top bottom",
          end: "center 55%",
          scrub: 0.3,
        },
      });
    });

    /* A section can offer several places to stop, such as one per card. */
    const stops = sections
      .filter((section) => !isFree(section))
      .flatMap((section) => {
        const inside = gsap.utils.toArray<HTMLElement>("[data-stop]", section);
        return inside.length ? inside : [section];
      });
    const removeSteps = inTurn(() => createSectionSteps(stops));

    return () => {
      removeSteps();
      removeHero();
      removeFlips();
      values.length = 0;
    };
  }, [trackRef]);

  return flips;
}
