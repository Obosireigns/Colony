import { AppIcon } from "@/components/app/icons";
import { IconRail } from "@/components/app/IconRail";
import { SubNav } from "@/components/app/SubNav";
import { workspace } from "@/data/dashboard";
import { PictureContent } from "./PictureContent";

/**
 * A still picture of My Dashboard for the website. Nothing in it is a link;
 * the working page is /app/dashboard. It adapts to the space it is given, not
 * to the screen: the @3xl classes apply once its own box is at least 768px
 * wide, and the @6xl ones from 1152px, where the side menu fits.
 */
export function DashboardScreen() {
  return (
    <div className="@container h-full bg-background text-left">
      <div className="flex h-full">
        <IconRail
          current="Work"
          userName={workspace.owner}
          className="hidden @3xl:flex"
        />
        <SubNav
          current="My Dashboard"
          workspaceName={workspace.name}
          className="hidden @6xl:flex"
        />
        <div className="flex min-w-0 flex-1 flex-col">
          <TopBar />
          <div className="p-4 @6xl:px-9 @6xl:py-6">
            <PictureContent />
          </div>
        </div>
      </div>
    </div>
  );
}

function TopBar() {
  return (
    <div className="flex items-center gap-5 border-b border-border-default p-4 @6xl:h-[104px] @6xl:shrink-0 @6xl:px-9 @6xl:py-0">
      <div className="min-w-0 flex-1">
        <h2 className="type-lg @6xl:type-2xl">
          Good morning, {workspace.owner}
        </h2>
        <p className="type-sm text-text-secondary">
          You have 2 tasks pending and{" "}
          <span className="font-medium text-danger-400">1 is overdue.</span>
        </p>
      </div>
      <span className="type-sm hidden h-12 w-72 items-center gap-3 rounded-md border-[1.5px] border-border-default bg-surface-1 px-4 text-text-secondary @6xl:flex">
        <AppIcon name="search" />
        Search tasks, projects, owner…
      </span>
      <span className="hidden size-12 items-center justify-center rounded-full border border-border-default bg-surface-2 @6xl:flex">
        <AppIcon name="bell" />
      </span>
    </div>
  );
}
