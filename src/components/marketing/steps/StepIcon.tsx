import type { ReactNode } from "react";

const paths = {
  workspace: (
    <path d="M12 19H5.500a2 2 0 0 1-2-2V6.500a2 2 0 0 1 2-2h3.200l2 2.500H17a2 2 0 0 1 2 2v2.500M9 9h10M18 14.500v6M15 17.500h6" />
  ),
  idea: (
    <path d="M9.500 16.500c0-1.500-3-2.700-3-6a5.500 5.500 0 0 1 11 0c0 3.300-3 4.500-3 6M9.500 16.500h5M9.800 19h4.400M10.800 21h2.400M12 2.800V1.500M5.300 4.800l-.9-.9M18.700 4.800l.9-.9M3.500 11H2.200M20.500 11h1.300" />
  ),
  team: (
    <path d="M10 11.500a3.500 3.500 0 1 0 0-7 3.500 3.500 0 0 0 0 7ZM3.500 17.500c0-2 2.900-3.500 6.500-3.500s6.500 1.500 6.500 3.500-2.900 2.500-6.500 2.500-6.500-.5-6.500-2.500ZM19 6v5M16.500 8.500h5" />
  ),
} satisfies Record<string, ReactNode>;

export type StepIconName = keyof typeof paths;

/** Decorative: the title under it carries the meaning. */
export function StepIcon({
  name,
  className,
}: {
  name: StepIconName;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      className={className}
    >
      {paths[name]}
    </svg>
  );
}
