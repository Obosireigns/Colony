/* Icons are decorative: the control around them carries the label. */
const shared = {
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.5,
  strokeLinecap: "round",
  strokeLinejoin: "round",
  "aria-hidden": true,
} as const;

export function CloseIcon({ className = "size-6" }: { className?: string }) {
  return (
    <svg {...shared} className={className}>
      <path d="M5 5l14 14M19 5L5 19" />
    </svg>
  );
}

export function ArrowRightIcon({
  className = "size-5",
}: {
  className?: string;
}) {
  return (
    <svg {...shared} data-arrow className={className}>
      <path d="M3 12h18M15 6l6 6-6 6" />
    </svg>
  );
}

export function MenuIcon({ className = "size-6" }: { className?: string }) {
  return (
    <svg {...shared} className={className}>
      <path d="M4 8h16M4 16h16" />
    </svg>
  );
}

export function CheckIcon({ className = "size-5" }: { className?: string }) {
  return (
    <svg {...shared} className={className}>
      {/* A length of 1 lets the checkbox draw it. */}
      <path pathLength={1} d="M5 12.500l4.500 4.500L19 7" />
    </svg>
  );
}

export function PlusIcon({ className = "size-5" }: { className?: string }) {
  return (
    <svg {...shared} className={className}>
      <path d="M12 5v14M5 12h14" />
    </svg>
  );
}

export function MinusIcon({ className = "size-5" }: { className?: string }) {
  return (
    <svg {...shared} className={className}>
      <path d="M5 12h14" />
    </svg>
  );
}

export function ChevronDownIcon({
  className = "size-5",
}: {
  className?: string;
}) {
  return (
    <svg {...shared} className={className}>
      <path d="M5 9l7 7 7-7" />
    </svg>
  );
}

export function CalendarIcon({ className = "size-5" }: { className?: string }) {
  return (
    <svg {...shared} className={className}>
      <rect x="4" y="5" width="16" height="15" rx="3" />
      <path d="M8 3v3M16 3v3M4 10h16" />
    </svg>
  );
}

export function PlayIcon({ className = "size-5" }: { className?: string }) {
  return (
    <svg {...shared} className={className}>
      <path d="M8 5.5v13l10.5-6.5z" />
    </svg>
  );
}

export function PauseIcon({ className = "size-5" }: { className?: string }) {
  return (
    <svg {...shared} className={className}>
      <path d="M9 6v12M15 6v12" />
    </svg>
  );
}

export function EyeIcon({ className = "size-5" }: { className?: string }) {
  return (
    <svg {...shared} className={className}>
      <path d="M2.500 12S6 5.500 12 5.500 21.500 12 21.500 12 18 18.500 12 18.500 2.500 12 2.500 12z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}

export function EyeOffIcon({ className = "size-5" }: { className?: string }) {
  return (
    <svg {...shared} className={className}>
      <path d="M2.500 12S6 5.500 12 5.500 21.500 12 21.500 12 18 18.500 12 18.500 2.500 12 2.500 12z" />
      <circle cx="12" cy="12" r="3" />
      <path d="M4 20L20 4" />
    </svg>
  );
}

export function UploadIcon({ className = "size-6" }: { className?: string }) {
  return (
    <svg {...shared} className={className}>
      <path d="M12 15V4M8 8l4-4 4 4M3 15v3a2 2 0 002 2h14a2 2 0 002-2v-3" />
    </svg>
  );
}

export function SpinnerIcon({ className = "size-5" }: { className?: string }) {
  return (
    <svg {...shared} className={`motion-safe:animate-spin ${className}`}>
      <path d="M12 3a9 9 0 109 9" />
    </svg>
  );
}
