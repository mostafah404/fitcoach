// The API sends dates as text: "2026-12-26". We keep them as text and only convert when
// needed. Note: new Date("2026-12-26") means midnight in UTC, which can show as the day
// before in some time zones, so we always parse "…T00:00" (midnight local time).

import { useSyncExternalStore } from "react";

export function toIsoDate(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, "0"); // JavaScript months start at 0
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

export function addDays(isoDate: string, days: number): string {
  const date = new Date(`${isoDate}T00:00`);
  date.setDate(date.getDate() + days);
  return toIsoDate(date);
}

/** "2026-12-26" -> "Sat, 26 Dec" */
export function formatDay(isoDate: string): string {
  return new Date(`${isoDate}T00:00`).toLocaleDateString("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
  });
}

function onReturnToTab(callback: () => void) {
  document.addEventListener("visibilitychange", callback);
  return () => document.removeEventListener("visibilitychange", callback);
}

/**
 * Today's date on the user's own clock, or null while the page is still static HTML.
 *
 * Next.js builds the HTML ahead of time, when "today" isn't known yet, so the date must
 * be read in the browser. It is checked again when the user comes back to the tab, in
 * case the page was left open overnight.
 */
export function useToday(): string | null {
  return useSyncExternalStore(
    onReturnToTab,
    () => toIsoDate(new Date()),
    () => null,
  );
}
