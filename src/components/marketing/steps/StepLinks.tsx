import { OrbDot } from "@/components/ui/OrbDot";
import type { OrbTone } from "@/lib/logo-orbs";

/* One idea goes into the plan, and three tasks come out for the team. */
const links: { tone: OrbTone; size: string }[][] = [
  [{ tone: "primary", size: "size-4" }],
  [
    { tone: "secondary", size: "size-3" },
    { tone: "lavender", size: "size-3" },
    { tone: "primary", size: "size-3" },
  ],
];

/**
 * The lines between the cards, with the orbs that travel along them. They are
 * laid out at the end of the journey, so without motion they still show what
 * leads to what. Sits over the card row and uses its --gap, --icon and
 * --icon-top sizes. On phones the cards sit below each other, and so do these.
 */
export function StepLinks() {
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-0 z-20 hidden grid-cols-3 gap-(--gap) md:grid deck:grid deck:grid-cols-1 deck:grid-rows-3"
    >
      {links.map((orbs, index) => (
        <div key={index} className="relative">
          <div
            data-link
            className="absolute top-[calc(var(--icon-top)+var(--icon)/2)] left-[calc(50%+var(--icon)/2+1rem)] h-px w-[calc(100%+var(--gap)-var(--icon)-2rem)] deck:top-[calc(50%+var(--icon)/2+0.375rem)] deck:left-[calc(1.25rem+var(--icon)/2)] deck:h-[calc(100%+var(--gap)-var(--icon)-0.75rem)] deck:w-px"
          >
            <div
              data-link-line
              className="size-full origin-left bg-primary-600 deck:origin-top"
            />
            <div className="absolute inset-y-0 right-0 flex items-center gap-2 deck:inset-x-0 deck:top-auto deck:bottom-0 deck:flex-col deck:gap-1">
              {orbs.map(({ tone, size }) => (
                <OrbDot key={tone} tone={tone} data-link-orb className={size} />
              ))}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

/** The same links between plain cards, on phones too short to pin them. */
export function PhoneStepLink({ index }: { index: number }) {
  const orbs = links[index];
  if (!orbs) return null;
  return (
    <div
      aria-hidden
      className="absolute inset-x-0 top-full flex h-(--gap) flex-col items-center md:hidden deck:hidden"
    >
      <span className="w-px flex-1 bg-primary-600" />
      <span className="flex gap-1.5 py-1">
        {orbs.map(({ tone, size }) => (
          <OrbDot key={tone} tone={tone} className={size} />
        ))}
      </span>
    </div>
  );
}
