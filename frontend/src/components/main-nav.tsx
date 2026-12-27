"use client";
// The menu. It runs in the browser because it needs the current URL to highlight the
// open page.

import { CalendarCheck, ChartLine, Dumbbell, Utensils } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

import { cn } from "@/lib/utils";

const LINKS = [
  { href: "/", label: "Today", icon: CalendarCheck },
  { href: "/meals", label: "Meals", icon: Utensils },
  { href: "/workouts", label: "Workouts", icon: Dumbbell },
  { href: "/progress", label: "Progress", icon: ChartLine },
];

export function MainNav({ variant }: { variant: "sidebar" | "tabs" }) {
  const pathname = usePathname();
  const isTabs = variant === "tabs";

  return (
    <nav aria-label="Main" className={isTabs ? "grid grid-cols-4" : "flex flex-col gap-1"}>
      {LINKS.map(({ href, label, icon: Icon }) => {
        const isActive = pathname === href;
        return (
          <Link
            key={href}
            href={href}
            aria-current={isActive ? "page" : undefined}
            className={cn(
              "flex items-center font-medium text-muted-foreground hover:text-foreground",
              isTabs
                ? "flex-col gap-1 py-2 text-xs"
                : "gap-3 rounded-lg px-3 py-2 text-sm hover:bg-sidebar-accent",
              isActive && "text-primary hover:text-primary",
              isActive && !isTabs && "bg-sidebar-accent",
            )}
          >
            <Icon className="size-5" aria-hidden />
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
