import { useId } from "react";
import { cn } from "@/lib/cn";
import { logoOrbs, orbTones } from "@/lib/logo-orbs";

/** Six glass orbs, lit from the top left. */
export function LogoMark({ className = "size-9" }: { className?: string }) {
  const id = useId();

  return (
    <svg viewBox="0 0 40 40" aria-hidden className={cn("shrink-0", className)}>
      <defs>
        {/* Light side, body colour, then a dark edge: this makes it look round. */}
        {orbTones.map((tone) => (
          <radialGradient
            key={tone}
            id={`${id}-${tone}`}
            cx="0.36"
            cy="0.32"
            r="0.72"
          >
            <stop
              offset="0"
              style={{ stopColor: `var(--color-${tone}-200)` }}
            />
            <stop
              offset="0.4"
              style={{ stopColor: `var(--color-${tone}-400)` }}
            />
            <stop
              offset="0.75"
              style={{ stopColor: `var(--color-${tone}-600)` }}
            />
            <stop
              offset="1"
              style={{
                stopColor: `color-mix(in srgb, var(--color-${tone}-600) 40%, var(--color-background))`,
              }}
            />
          </radialGradient>
        ))}
      </defs>
      {logoOrbs.map(({ x, y, r, tone }) => (
        <g key={`${x}-${y}`}>
          <circle cx={x} cy={y} r={r} fill={`url(#${id}-${tone})`} />
          {/* The small bright reflection. */}
          <ellipse
            cx={x - r * 0.34}
            cy={y - r * 0.42}
            rx={r * 0.26}
            ry={r * 0.17}
            transform={`rotate(-38 ${x - r * 0.34} ${y - r * 0.42})`}
            className="fill-light-surface-1"
            opacity="0.85"
          />
        </g>
      ))}
    </svg>
  );
}

export function Logo({ className }: { className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <LogoMark />
      <span className="font-display text-2xl leading-none font-semibold tracking-caps">
        COLONY
      </span>
    </span>
  );
}
