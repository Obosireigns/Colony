import type { AppIconName } from "@/components/app/icons";
import type { TopPanelName } from "@/lib/top-panel-store";
import { sampleProjectHref } from "./projects";

/* Every menu in the app is built from this file. An item without an href or a panel has
   no page yet, so it is shown dimmed and can't be opened. */

export interface NavItem {
  label: string;
  icon: AppIconName;
  href?: string;
  /** Also mark the item as current on every address that starts with this. */
  section?: string;
  /** Opens the project the workspace works on now. href is the sample one. */
  isCurrentProject?: boolean;
  /** Opens a panel over the page instead of a page. */
  panel?: TopPanelName;
  /** Titles that open underneath, like a folder. They have no pages. */
  children?: string[];
}

export interface NavArea {
  label: string;
  icon: AppIconName;
  /** The page the area opens on. */
  href: string;
  items: NavItem[];
}

export const areas: NavArea[] = [
  {
    label: "Napkin",
    icon: "napkin",
    href: "/app/napkin",
    items: [
      { label: "Idea Bank", icon: "idea" },
      {
        label: "Napkin",
        icon: "napkin",
        href: "/app/napkin",
        section: "/app/napkin",
      },
      {
        label: "History",
        icon: "timeline",
        children: [
          "Colony pre-launch SEO brief",
          "Colony public beta launch",
          "Wholesale price list",
        ],
      },
    ],
  },
  {
    label: "Work",
    icon: "work",
    href: "/app/dashboard",
    items: [
      { label: "My Dashboard", icon: "dashboard", href: "/app/dashboard" },
      { label: "Overview", icon: "overview" },
      { label: "Calendar", icon: "calendar" },
      { label: "Schedules", icon: "schedules" },
      {
        label: "Projects",
        icon: "projects",
        href: sampleProjectHref,
        section: "/app/projects",
        isCurrentProject: true,
      },
      { label: "Goals", icon: "goals" },
      { label: "Tasks", icon: "tasks" },
      { label: "Recurring Tasks", icon: "recurring" },
      { label: "Timeline", icon: "timeline" },
      { label: "Notifications", icon: "bell", panel: "notifications" },
      { label: "Trash", icon: "trash" },
    ],
  },
  {
    label: "Team",
    icon: "team",
    href: "/app/team/pulse",
    items: [
      { label: "Team Workload", icon: "workload" },
      { label: "Team Pulse", icon: "member", href: "/app/team/pulse" },
      { label: "Team Members", icon: "member" },
    ],
  },
  {
    label: "Client",
    icon: "client",
    href: "/app/clients/pipeline",
    items: [
      { label: "CRM", icon: "chart" },
      { label: "Prospects", icon: "people" },
      { label: "Import Prospects", icon: "import" },
      { label: "Prospect Lists", icon: "list" },
      {
        label: "Sales Pipeline",
        icon: "pipeline",
        href: "/app/clients/pipeline",
      },
    ],
  },
];

/** Shown under the areas in the rail. It has no page yet. */
export const settingsItem: NavItem = { label: "Settings", icon: "settings" };

export function isCurrentItem({ href, section }: NavItem, pathname: string) {
  return (
    pathname === href ||
    (section !== undefined && `${pathname}/`.startsWith(`${section}/`))
  );
}

/** The area that holds the page at this address. */
export function findArea(pathname: string) {
  return areas.find(({ items }) =>
    items.some((item) => isCurrentItem(item, pathname)),
  );
}
