import { Suspense } from "react";
import { AppGate } from "@/components/app/shell/AppGate";
import { ShellNav, ShellNavFor } from "@/components/app/shell/ShellNav";
import { TopPanels } from "@/components/app/shell/TopPanels";

/** The frame around every /app page: the rail, the side menu and the page. */
export default function AppLayout({ children }: LayoutProps<"/app">) {
  return (
    <AppGate>
      <a
        href="#main"
        className="type-link-base fixed top-2 left-4 z-50 -translate-y-20 rounded-lg bg-primary-400 px-6 py-3 text-text-on-brand focus:translate-y-0"
      >
        Skip to content
      </a>
      <div className="flex flex-1">
        <Suspense fallback={<ShellNavFor />}>
          <ShellNav />
        </Suspense>
        {/* On phones the space at the bottom keeps the page clear of the bar. */}
        <main
          id="main"
          tabIndex={-1}
          className="flex min-w-0 flex-1 flex-col outline-none max-md:pb-[calc(4.75rem+env(safe-area-inset-bottom))]"
        >
          {children}
        </main>
      </div>
      <TopPanels />
    </AppGate>
  );
}
