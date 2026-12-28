"use client";

import { usePathname } from "next/navigation";
import { findArea } from "@/data/navigation";
import { Rail } from "./Rail";
import { SubNav } from "./SubNav";
import { WorkspacePill } from "./WorkspacePill";

/** The rail and the side menu, with the current page marked. */
export function ShellNav() {
  return <ShellNavFor pathname={usePathname()} />;
}

/** Without an address it marks nothing: used while the address is unknown. */
export function ShellNavFor({ pathname = "" }: { pathname?: string }) {
  const area = findArea(pathname);

  return (
    <>
      <Rail pathname={pathname} currentArea={area} />
      {/* Below 1152px AreaMenu shows the same list instead. The gap above the
          list is 56px, and less on short windows. */}
      <div className="sticky top-0 hidden h-svh w-[261px] shrink-0 flex-col overflow-y-auto [scrollbar-width:none] border-r border-surface-3 pt-10 pb-6 min-[72rem]:flex">
        <WorkspacePill className="mr-4 ml-[21px]" />
        {area && (
          <SubNav
            key={area.label}
            area={area}
            pathname={pathname}
            className="mt-[clamp(1rem,10svh-3.4rem,3.5rem)]"
          />
        )}
      </div>
    </>
  );
}
