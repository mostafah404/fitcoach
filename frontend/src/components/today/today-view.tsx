"use client";
// Connects the form and the list: "Edit" in the list opens that day in the form.

import { useState } from "react";

import { Skeleton } from "@/components/ui/skeleton";
import { useToday } from "@/lib/dates";

import { DayForm } from "./day-form";
import { RecentLogs } from "./recent-logs";

export function TodayView() {
  const today = useToday();
  // null = "whatever today is", until the user picks another day.
  const [pickedDate, setPickedDate] = useState<string | null>(null);

  if (today === null) return <Skeleton className="h-96 w-full" />;

  function editDay(date: string) {
    setPickedDate(date);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  return (
    <div className="flex flex-col gap-6">
      <DayForm date={pickedDate ?? today} today={today} onDateChange={setPickedDate} />
      <RecentLogs today={today} onEdit={editDay} />
    </div>
  );
}
