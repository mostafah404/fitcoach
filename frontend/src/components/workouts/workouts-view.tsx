"use client";

import { useState } from "react";

import { Skeleton } from "@/components/ui/skeleton";
import { useWorkouts, type Workout } from "@/lib/api/workouts";
import { addDays, useToday } from "@/lib/dates";

import { WorkoutForm } from "./workout-form";
import { WorkoutList } from "./workout-list";

export function WorkoutsView() {
  const today = useToday();
  if (today === null) return <Skeleton className="h-96 w-full" />;
  return <WorkoutsContent today={today} />;
}

function WorkoutsContent({ today }: { today: string }) {
  const [daysShown, setDaysShown] = useState(30);
  const [editing, setEditing] = useState<Workout | null>(null);
  // Goes up after each saved workout, so the form starts again empty.
  const [formNumber, setFormNumber] = useState(0);
  const workouts = useWorkouts(addDays(today, -(daysShown - 1)), today);

  const pastSets = (workouts.data ?? []).flatMap((workout) => workout.sets);
  const exercises = [...new Set(pastSets.map((set) => set.exercise))].sort();

  return (
    <div className="flex flex-col gap-6">
      <WorkoutForm
        key={editing ? `edit-${editing.id}` : `new-${formNumber}`}
        today={today}
        workout={editing}
        exercises={exercises}
        onDone={() => {
          setEditing(null);
          setFormNumber((number) => number + 1);
        }}
      />
      <WorkoutList
        workouts={workouts.data}
        isPending={workouts.isPending}
        error={workouts.error}
        daysShown={daysShown}
        onShowMore={() => setDaysShown((days) => days + 60)}
        onEdit={setEditing}
        onDeleted={(id) => setEditing((current) => (current?.id === id ? null : current))}
      />
    </div>
  );
}
