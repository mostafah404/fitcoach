// The frame around every page: a sidebar on wide screens, a top bar and bottom tabs on
// phones. Tailwind's `md:` prefix means "from 768px wide", so `hidden md:flex` is
// hidden on phones and visible on larger screens.

import { ApiStatus } from "./api-status";
import { MainNav } from "./main-nav";

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col md:flex-row">
      <header className="flex items-center justify-between border-b px-4 py-3 md:hidden">
        <Brand />
        <ApiStatus />
      </header>

      <aside className="sticky top-0 hidden h-dvh w-56 shrink-0 flex-col gap-6 border-r bg-sidebar p-4 md:flex">
        <Brand />
        <MainNav variant="sidebar" />
        <div className="mt-auto">
          <ApiStatus />
        </div>
      </aside>

      {/* pb-24 leaves room for the phone tabs, which float over the bottom of the page. */}
      <main className="mx-auto w-full max-w-3xl flex-1 px-4 pt-6 pb-24 md:px-8 md:py-10">
        {children}
      </main>

      <div className="fixed inset-x-0 bottom-0 z-10 border-t bg-background pb-[env(safe-area-inset-bottom)] md:hidden">
        <MainNav variant="tabs" />
      </div>
    </div>
  );
}

function Brand() {
  return <span className="text-lg font-bold tracking-tight text-primary">FitCoach</span>;
}
