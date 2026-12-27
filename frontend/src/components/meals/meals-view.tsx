"use client";

import { useState } from "react";

import { DayPicker } from "@/components/day-picker";
import { Skeleton } from "@/components/ui/skeleton";
import type { Meal } from "@/lib/api/meals";
import { useToday } from "@/lib/dates";

import { DayMeals } from "./day-meals";
import { MealForm } from "./meal-form";

export function MealsView() {
  const today = useToday();
  const [pickedDate, setPickedDate] = useState<string | null>(null);
  const [editing, setEditing] = useState<Meal | null>(null);
  // Goes up after each new meal, so the form starts again empty.
  const [formNumber, setFormNumber] = useState(0);

  if (today === null) return <Skeleton className="h-96 w-full" />;
  const date = pickedDate ?? today;

  return (
    <div className="flex flex-col gap-6">
      <DayPicker
        date={date}
        today={today}
        onChange={(picked) => {
          setPickedDate(picked);
          setEditing(null);
        }}
      />
      <DayMeals
        date={date}
        onEdit={setEditing}
        onDeleted={(id) => setEditing((current) => (current?.id === id ? null : current))}
      />
      <MealForm
        key={editing ? `edit-${editing.id}` : `new-${date}-${formNumber}`}
        date={date}
        meal={editing}
        onDone={() => {
          setEditing(null);
          setFormNumber((number) => number + 1);
        }}
      />
    </div>
  );
}
