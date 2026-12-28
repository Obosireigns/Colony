import type { ReactNode } from "react";

/** Three bars, like a signal. The more of them are bright, the more urgent. */
function PriorityBars({ filled }: { filled: number }) {
  return (
    <g strokeWidth={3}>
      {["M6 18v-3", "M12 18v-7", "M18 18V6.500"].map((bar, index) => (
        <path key={bar} d={bar} opacity={index < filled ? 1 : 0.3} />
      ))}
    </g>
  );
}

/* Every icon is drawn on a 24 x 24 grid with the same line, so they match. */
const paths = {
  napkin: (
    /* The one solid icon: the logo's dots, with three small ones between.
       The big one is in the exact middle, because the icon spins on the website. */
    <g fill="currentColor" stroke="none">
      <circle cx="12" cy="12" r="3.5" />
      <circle cx="12" cy="2.9" r="2" />
      <circle cx="3.4" cy="9.4" r="2" />
      <circle cx="20.6" cy="9.4" r="2" />
      <circle cx="6.6" cy="20" r="2" />
      <circle cx="17.4" cy="20" r="2" />
      <circle cx="7.1" cy="10.1" r="1.1" />
      <circle cx="16.9" cy="10.1" r="1.1" />
      <circle cx="12" cy="18.5" r="1.1" />
    </g>
  ),
  work: <path d="M4 10.5L12 4l8 6.5V18a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2zM12 15.5v.01" />,
  team: (
    <>
      <circle cx="12" cy="9" r="3" />
      <path d="M6.5 19c0-3 2.4-5 5.5-5s5.5 2 5.5 5M6 11.5A2.5 2.5 0 0 1 6 6.6M18 11.5a2.5 2.5 0 0 0 0-4.9M3 17c0-1.6.8-2.8 2-3.4M21 17c0-1.6-.8-2.8-2-3.4" />
    </>
  ),
  client: (
    <>
      <circle cx="12" cy="8" r="4" />
      <path d="M4.5 20c0-3.6 3.2-6 7.5-6s7.5 2.4 7.5 6" />
    </>
  ),
  settings: (
    <>
      <circle cx="12" cy="12" r="3" />
      <path d="M12 3l2 2.3 3-.4 1 2.9 2.7 1.400L19.7 12l1 2.8-2.7 1.4-1 2.9-3-.4L12 21l-2-2.3-3 .4-1-2.9-2.7-1.4 1-2.8-1-2.800L6 7.800l1-2.9 3 .4z" />
    </>
  ),
  dashboard: (
    <>
      <rect x="3.5" y="3.5" width="7" height="7" rx="2" />
      <rect x="13.5" y="3.5" width="7" height="7" rx="2" />
      <rect x="3.5" y="13.5" width="7" height="7" rx="2" />
      <rect x="13.5" y="13.5" width="7" height="7" rx="2" />
    </>
  ),
  overview: <path d="M4 18V6a2 2 0 0 1 2-2h3.500l2 2.500H18a2 2 0 0 1 2 2V18a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2zM8 13h8" />,
  calendar: (
    <>
      <rect x="4" y="5" width="16" height="15" rx="3" />
      <path d="M8 3v3M16 3v3M4 10h16" />
    </>
  ),
  schedules: (
    <>
      <rect x="4" y="5" width="16" height="15" rx="3" />
      <path d="M8 3v3M16 3v3M9 11.500h1V16M13 11.500h2.500L14 16" />
    </>
  ),
  projects: <path d="M4 11h16l-1.2 7a2 2 0 0 1-2 1.700H7.200a2 2 0 0 1-2-1.700zM6 7.700h12M8 4.500h8" />,
  goals: (
    <>
      <path d="M20 10.500A8.5 8.5 0 1 1 13.5 4" />
      <path d="M15.8 11.500A4 4 0 1 1 12.5 8.200M12 12l5-5M17 7V4l3-1v3h1l-1 1.500z" />
    </>
  ),
  tasks: <path d="M11 6h9M11 12h9M11 18h9M4 6l1.2 1.200L7.5 5M4 12l1.2 1.200L7.5 11M4 18l1.2 1.200L7.5 17" />,
  recurring: <path d="M4 11V9.500a3 3 0 0 1 3-3h12M16.5 4L19 6.5 16.5 9M20 13v1.500a3 3 0 0 1-3 3H5M7.5 20L5 17.5 7.5 15" />,
  timeline: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 7v5l3 2" />
    </>
  ),
  bell: <path d="M6 10a6 6 0 0 1 12 0c0 4 1.5 5 1.5 6.500h-15C4.5 15 6 14 6 10zM10 19.500h4" />,
  trash: <path d="M4 7h16M9 7V4.500h6V7M6 7l.8 11a2 2 0 0 0 2 1.900h6.400a2 2 0 0 0 2-1.900L18 7M10 11v5M14 11v5" />,
  idea: <path d="M9.500 16.500c0-1.500-2.500-2.500-2.500-5.500a5 5 0 0 1 10 0c0 3-2.500 4-2.500 5.500zM10 20h4M12 3v-.5M5 6L4.500 5.500M19 6l.5-.5M3.500 12H3M21 12h-.5" />,
  workload: (
    <>
      <circle cx="7" cy="5.500" r="2" />
      <ellipse cx="7" cy="11" rx="4" ry="1.800" />
      <circle cx="17" cy="14" r="2" />
      <ellipse cx="17" cy="19.500" rx="4" ry="1.800" />
      <path d="M15 4a4.500 4.500 0 0 1 4.500 4.500M9 20.500A4.500 4.500 0 0 1 4.500 16" />
    </>
  ),
  member: (
    <>
      <circle cx="10.500" cy="7.500" r="4" />
      <path d="M12 14.500H9.500c-3 0-5.500 1.500-5.500 3.700 0 1.500 1 2.300 2.500 2.300H12" />
      <circle cx="17.500" cy="17.500" r="2.200" />
      <path d="M17.500 13.800v1.500M17.500 19.700v1.500M14.300 15.600l1.300.8M19.400 18.600l1.300.8M14.300 19.400l1.300-.8M19.400 16.400l1.300-.8" />
    </>
  ),
  people: (
    <>
      <circle cx="9" cy="8.500" r="3.500" />
      <path d="M2.500 17.500c0-2.200 2.900-4 6.500-4s6.500 1.800 6.500 4c0 1.300-1 2-2.500 2H5c-1.500 0-2.500-.7-2.500-2zM15 5a3.500 3.500 0 0 1 0 7M18 14.500c2 .5 3.500 1.600 3.500 3 0 1.100-.8 1.700-2 1.900" />
    </>
  ),
  chart: <path d="M3.500 4v14a2 2 0 0 0 2 2h15M7.500 16.500c3 0 2.500-8 5-8s1.500 3 3.500 3 2-5.500 4-6" />,
  import: <path d="M12 4v10M8.500 11l3.500 3.500 3.500-3.500M4 15.500V18a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2.500" />,
  list: <path d="M8.500 6H20M8.500 12H20M8.500 18H20M4.500 6v.01M4.500 12v.01M4.500 18v.01" />,
  kanban: (
    <>
      <rect x="3.5" y="3.5" width="17" height="17" rx="2.500" />
      <path d="M8 7.500v7M12 7.500v4M16 7.500v5.500" />
    </>
  ),
  pipeline: <path d="M4.500 5h15a1.500 1.500 0 0 1 1.300 2.300L13.500 19a1.800 1.800 0 0 1-3 0L3.200 7.300A1.500 1.500 0 0 1 4.500 5zM5 10h14M8 14.500h8" />,
  search: (
    <>
      <circle cx="11" cy="11" r="7" />
      <path d="M16 16l4.5 4.5" />
    </>
  ),
  chevron: <path d="M9 5l7 7-7 7" />,
  check: <path d="M5 12.500l4.5 4.500L19 7.5" />,
  alert: <path d="M12 4.500L20.5 19h-17zM12 10v4M12 16.500v.01" />,
  sparkle: (
    <>
      <path d="M10.5 5.5c.8 4.2 2.3 5.7 6.5 6.5-4.2.8-5.7 2.3-6.5 6.5-.8-4.2-2.3-5.7-6.5-6.5 4.2-.8 5.700-2.300 6.500-6.500z" />
      <path d="M18.500 2.500c.3 1.700.8 2.200 2.500 2.500-1.700.3-2.200.8-2.500 2.500-.3-1.700-.8-2.200-2.500-2.500 1.700-.3 2.200-.8 2.500-2.500zM4.500 17.500c.2 1.300.7 1.800 2 2-1.300.2-1.800.7-2 2-.2-1.300-.7-1.800-2-2 1.300-.2 1.800-.7 2-2z" />
    </>
  ),
  brief: (
    <>
      <path d="M11.500 20.500H7a3 3 0 0 1-3-3v-11a3 3 0 0 1 3-3h10a3 3 0 0 1 3 3v4.500M8 8.500h8M8 12.500h4" />
      <path d="M15 20.500v-4.300a2.500 2.500 0 0 1 5 0v3.300a1.300 1.300 0 0 1-2.600 0v-3" />
    </>
  ),
  mic: (
    <>
      <rect x="8.500" y="3" width="7" height="12" rx="3.500" />
      <path d="M5 11.500a7 7 0 0 0 14 0M12 18.500V21" />
    </>
  ),
  pen: (
    <>
      <path d="M14 5.500l4.500 4.500-1.700 6.200a2 2 0 0 1-1.400 1.400L4 20.500 6.900 9a2 2 0 0 1 1.400-1.400zM13 6.500l2-3 5.500 5.500-3 2M4 20.500l6-6" />
      <circle cx="11.500" cy="13" r="1.500" />
    </>
  ),
  megaphone: (
    <path d="M8 7.500h2.500l6.200-3.300a1.200 1.200 0 0 1 1.800 1v11.600a1.200 1.200 0 0 1-1.800 1l-6.200-3.300H8a3.500 3.500 0 0 1 0-7zM10.500 7.500v7M7.500 14.500l1.200 4.700a1.300 1.300 0 0 0 1.300 1h.8a1 1 0 0 0 1-1.200l-1-4.300M21 9.500v3" />
  ),
  globe: (
    <>
      <circle cx="12" cy="12" r="8.500" />
      <path d="M3.500 12h17M12 3.500c2.500 2.500 3.500 5.300 3.500 8.500s-1 6-3.500 8.500c-2.500-2.500-3.500-5.300-3.500-8.500s1-6 3.500-8.500z" />
    </>
  ),
  edit: <path d="M14.500 6.200l3.800 3.800M4 20l.8-4.300L15.800 4.700a2 2 0 0 1 2.800 0l1.200 1.200a2 2 0 0 1 0 2.800L8.500 19.200zM13.500 20.500h7" />,
  brain: <path d="M12 5.500a2.500 2.500 0 0 0-4.900-.6A3 3 0 0 0 5 9.300a3.300 3.300 0 0 0 0 5.400 3 3 0 0 0 2.800 4.200A2.300 2.300 0 0 0 12 18zM12 5.500a2.500 2.500 0 0 1 4.900-.6A3 3 0 0 1 19 9.300a3.300 3.300 0 0 1 0 5.400 3 3 0 0 1-2.800 4.200A2.300 2.300 0 0 1 12 18zM12 9.500c-.2 1.300-1 2-2.500 2M12 13c.2 1.300 1 2 2.500 2" />,
  bolt: <path d="M13 3L5.500 13.500H11L10.500 21l8-10.500H13z" />,
  signpost: <path d="M12 3v2M12 13v8M9 21h6M5 5h12l3.500 4L17 13H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1z" />,
  flag: <path d="M5 21V4M5 4.500c5-2 8 2 14 0l-2.500 5L19 14.500c-6 2-9-2-14 0" />,
  plus: <path d="M12 5v14M5 12h14" />,
  circleCheck: (
    <>
      <circle cx="12" cy="12" r="8.500" />
      <path d="M8.500 12.200l2.500 2.500 4.500-5" />
    </>
  ),
  eye: (
    <>
      <path d="M2.500 12c2.200-4 5.500-6 9.500-6s7.300 2 9.500 6c-2.200 4-5.500 6-9.500 6s-7.300-2-9.500-6z" />
      <circle cx="12" cy="12" r="3" />
    </>
  ),
  doubleCheck: <path d="M2.500 13l4 4 8.500-10M11.500 16l1 1L21.500 7" />,
  lock: (
    <>
      <rect x="4.500" y="10" width="15" height="10.500" rx="3" />
      <path d="M8 10V7.500a4 4 0 0 1 8 0V10M12 15.200v.01" />
    </>
  ),
  comment: <path d="M6.500 4.500h11a2.500 2.500 0 0 1 2.500 2.500v7a2.500 2.500 0 0 1-2.500 2.500H12l-4.500 3.500v-3.500h-1A2.500 2.500 0 0 1 4 14V7a2.500 2.500 0 0 1 2.500-2.500zM8.500 9h7M8.500 12.500h4" />,
  priorityLow: <PriorityBars filled={1} />,
  priorityMedium: <PriorityBars filled={2} />,
  priorityHigh: <PriorityBars filled={3} />,
} satisfies Record<string, ReactNode>;

export type AppIconName = keyof typeof paths;

/** Decorative: the text next to it carries the meaning. */
export function AppIcon({
  name,
  className = "size-6",
}: {
  name: AppIconName;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      className={className}
    >
      {paths[name]}
    </svg>
  );
}
