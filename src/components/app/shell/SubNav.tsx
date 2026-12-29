"use client";

import Link from "next/link";
import { useId, useState } from "react";
import { AppIcon } from "@/components/app/icons";
import { isCurrentItem, type NavArea, type NavItem } from "@/data/navigation";
import { cn } from "@/lib/cn";
import { useCurrentProject } from "@/lib/project-store";
import { openTopPanel } from "@/lib/top-panel-store";
import { Unavailable } from "./Unavailable";

/* Rows are 60px high. On short windows they shrink, down to 44px, so the longest
   list still fits. */
const row =
  "type-base flex h-[clamp(2.75rem,6.2svh,3.75rem)] w-full items-center gap-3 pr-5 pl-[23px]";
const usable =
  "transition-colors duration-200 ease-out focus-visible:-outline-offset-2";

/** The pages inside one area. */
export function SubNav({
  area,
  pathname,
  onNavigate,
  className,
}: {
  area: NavArea;
  pathname: string;
  onNavigate?: () => void;
  className?: string;
}) {
  return (
    <nav aria-label={`${area.label} pages`} className={className}>
      <ul>
        {area.items.map((item) => (
          <li key={item.label}>
            <SubNavItem
              item={item}
              pathname={pathname}
              onNavigate={onNavigate}
            />
          </li>
        ))}
      </ul>
    </nav>
  );
}

function SubNavItem({
  item,
  pathname,
  onNavigate,
}: {
  item: NavItem;
  pathname: string;
  onNavigate?: () => void;
}) {
  const { label, icon, children, panel } = item;
  const project = useCurrentProject();
  const href =
    item.isCurrentProject && project
      ? `/app/projects/${project.id}`
      : item.href;

  if (children) return <Folder {...item} titles={children} />;

  if (panel) {
    return (
      <button
        type="button"
        aria-haspopup="dialog"
        onClick={() => {
          /* First the menu goes, so the panel is the only window. */
          onNavigate?.();
          openTopPanel(panel);
        }}
        className={cn(
          row,
          usable,
          "cursor-pointer text-text-secondary hover:bg-surface-1 hover:text-text-primary",
        )}
      >
        <AppIcon name={icon} />
        {label}
      </button>
    );
  }

  if (!href) {
    return (
      <Unavailable className={row}>
        <AppIcon name={icon} />
        {label}
      </Unavailable>
    );
  }

  const isCurrent = isCurrentItem(item, pathname);
  return (
    <Link
      href={href}
      onClick={onNavigate}
      aria-current={
        isCurrent ? (pathname === href ? "page" : "true") : undefined
      }
      className={cn(
        row,
        usable,
        "border-r-2",
        isCurrent
          ? "border-primary-400 bg-primary-400/7 text-primary-400"
          : "border-transparent text-text-secondary hover:bg-surface-1 hover:text-text-primary",
      )}
    >
      <AppIcon name={icon} />
      {label}
    </Link>
  );
}

/** Opens and closes to show the titles inside it. */
function Folder({
  label,
  icon,
  titles,
}: Pick<NavItem, "label" | "icon"> & { titles: string[] }) {
  const [isOpen, setIsOpen] = useState(false);
  const listId = useId();

  return (
    <>
      <button
        type="button"
        aria-expanded={isOpen}
        aria-controls={listId}
        onClick={() => setIsOpen(!isOpen)}
        className={cn(
          row,
          usable,
          "cursor-pointer text-text-secondary hover:bg-surface-1 hover:text-text-primary",
        )}
      >
        <AppIcon name={icon} />
        {label}
        <AppIcon
          name="chevron"
          className={cn(
            "ml-auto size-4 transition-transform duration-250 ease-out motion-reduce:transition-none",
            isOpen ? "-rotate-90" : "rotate-90",
          )}
        />
      </button>
      {/* A grid row can animate from 0 to the list's own height. */}
      <div
        id={listId}
        inert={!isOpen}
        className={cn(
          "grid transition-[grid-template-rows,opacity] duration-250 ease-out motion-reduce:transition-none",
          isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0",
        )}
      >
        <ul className="overflow-hidden">
          {titles.map((title) => (
            <li key={title}>
              <Unavailable className="type-sm flex h-[45px] items-center pr-5 pl-[59px]">
                <span className="truncate">{title}</span>
              </Unavailable>
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}
