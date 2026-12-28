import { cn } from "@/lib/cn";
import { Entrance, EntranceHeading, type EntranceName } from "./Entrance";

interface SectionHeadingProps {
  /** How the heading comes in, see src/styles/entrances.css. */
  entrance: EntranceName;
  /** The start of the heading, in the regular weight. */
  children: string;
  /** The end of the heading, in bold. */
  strong: string;
  text?: string;
  /** For leaving the text out where the screen has no room for it. */
  textClassName?: string;
}

export function SectionHeading({
  entrance,
  children,
  strong,
  text,
  textClassName,
}: SectionHeadingProps) {
  return (
    <Entrance name={entrance} className="text-center">
      <EntranceHeading
        name={entrance}
        strong={strong}
        className="text-[clamp(2.25rem,3.4vw,3.5rem)] leading-[1.15] font-regular tracking-[-0.045em] text-balance"
      >
        {children}
      </EntranceHeading>
      {text && (
        <p
          data-entrance-text
          className={cn(
            "mx-auto mt-4 max-w-[42rem] text-lg font-regular text-balance text-text-secondary",
            textClassName,
          )}
        >
          {text}
        </p>
      )}
    </Entrance>
  );
}
