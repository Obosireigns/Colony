import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useEffect, type RefObject } from "react";
import { inTurn } from "@/lib/in-turn";

/* How close the mouse gets before a label moves, and how far it moves. */
const REACH = 240;
const PUSH = 44;

/**
 * Moves the "Built for" section: the two lines slide in from opposite sides,
 * the labels pop in, drift slowly, and make way for the mouse. Phones
 * have no mouse to make way for, and reduced motion keeps everything still.
 */
export function useBuiltForMotion(sectionRef: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    return inTurn(() => {
      gsap.registerPlugin(ScrollTrigger);
      const media = gsap.matchMedia(section);

      media.add("(prefers-reduced-motion: no-preference)", () => {
        gsap
          .timeline({
            defaults: { ease: "power2.out" },
            scrollTrigger: {
              trigger: section,
              start: "top bottom",
              end: "top top",
              scrub: 0.3,
              invalidateOnRefresh: true,
            },
          })
          .from("[data-line='1']", { x: () => -window.innerWidth * 0.45 }, 0)
          .from("[data-line='2']", { x: () => window.innerWidth * 0.45 }, 0);
      });

      media.add(
        "(prefers-reduced-motion: no-preference)",
        () => {
          const labels = gsap.utils.toArray<HTMLElement>("[data-role]", section);

          gsap.from("[data-role-pop]", {
            opacity: 0,
            scale: 0.7,
            duration: 0.45,
            stagger: 0.09,
            ease: "power3.out",
            scrollTrigger: {
              trigger: section,
              start: "top 20%",
              toggleActions: "play none none reverse",
            },
          });

          /* Each label drifts at its own pace, only while it can be seen. */
          const drifts = gsap.utils
            .toArray<HTMLElement>("[data-role-drift]", section)
            .map((label, index) =>
              gsap.fromTo(
                label,
                { x: index % 2 ? 7 : -7, y: index % 3 ? -8 : 8 },
                {
                  x: index % 2 ? -7 : 7,
                  y: index % 3 ? 8 : -8,
                  duration: 3.6 + index * 0.45,
                  ease: "sine.inOut",
                  repeat: -1,
                  yoyo: true,
                  paused: true,
                },
              ),
            );
          ScrollTrigger.create({
            trigger: section,
            start: "top bottom",
            end: "bottom top",
            onToggle: ({ isActive }) =>
              drifts.forEach((drift) => drift.paused(!isActive)),
          });

          const movers = labels.map((label) => ({
            label,
            x: gsap.quickTo(label, "x", { duration: 0.6, ease: "power3.out" }),
            y: gsap.quickTo(label, "y", { duration: 0.6, ease: "power3.out" }),
          }));

          const onPointerMove = (event: PointerEvent) => {
            if (event.pointerType !== "mouse") return;
            for (const { label, x, y } of movers) {
              const box = label.getBoundingClientRect();
              /* Measure from the label's own place, not where it was pushed. */
              const homeX =
                box.left + box.width / 2 -
                Number(gsap.getProperty(label, "x"));
              const homeY =
                box.top + box.height / 2 -
                Number(gsap.getProperty(label, "y"));
              const awayX = homeX - event.clientX;
              const awayY = homeY - event.clientY;
              const distance = Math.hypot(awayX, awayY) || 1;
              const push = PUSH * Math.max(0, 1 - distance / REACH);
              x((awayX / distance) * push);
              y((awayY / distance) * push);
            }
          };
          const onPointerLeave = () => {
            for (const { x, y } of movers) {
              x(0);
              y(0);
            }
          };
          section.addEventListener("pointermove", onPointerMove);
          section.addEventListener("pointerleave", onPointerLeave);
          return () => {
            section.removeEventListener("pointermove", onPointerMove);
            section.removeEventListener("pointerleave", onPointerLeave);
          };
        },
      );

      return () => media.revert();
    });
  }, [sectionRef]);
}
