"use client";

import { useEffect, useId, useRef, useState } from "react";

import { NumberField } from "@/components/number-field";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { errorMessage } from "@/lib/api/errors";
import { useSaveWorkout, type Workout, type WorkoutKind } from "@/lib/api/workouts";
import { readNumber, readText } from "@/lib/forms";
import { numberSets } from "@/lib/sets";

import { newRow, type SetRow, SetRows } from "./set-rows";

const KINDS: { value: WorkoutKind; label: string }[] = [
  { value: "strength", label: "Strength" },
  { value: "cardio", label: "Cardio" },
];

type WorkoutFormProps = {
  today: string;
  workout: Workout | null;
  exercises: string[];
  onDone: () => void;
};

export function WorkoutForm({ today, workout, exercises, onDone }: WorkoutFormProps) {
  const save = useSaveWorkout(workout);
  const id = useId();
  const activityRef = useRef<HTMLInputElement>(null);

  // These two change what is on screen, so React keeps them in state. The other fields
  // are simply read when the form is submitted.
  const [kind, setKind] = useState<WorkoutKind>(workout?.kind ?? "strength");
  const [rows, setRows] = useState<SetRow[]>(() =>
    workout && workout.sets.length > 0 ? workout.sets.map(newRow) : [newRow()],
  );

  // After clicking "Edit" in the list, jump up to the form.
  useEffect(() => {
    if (workout) activityRef.current?.focus();
  }, [workout]);

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const isStrength = kind === "strength";

    save.mutate(
      {
        date: String(form.get("date")),
        kind,
        activity: readText(form, "activity") ?? "",
        duration_min: readNumber(form, "duration_min") ?? 0,
        distance_km: isStrength ? null : readNumber(form, "distance_km"),
        notes: readText(form, "notes"),
        sets: isStrength
          ? numberSets(
              rows.map((row) => ({
                exercise: row.exercise.trim(),
                reps: Number(row.reps),
                weight_kg: row.weight === "" ? null : Number(row.weight),
              })),
            )
          : [],
      },
      { onSuccess: onDone },
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>{workout ? "Edit workout" : "Add a workout"}</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div role="group" aria-label="Kind of workout" className="flex gap-1">
            {KINDS.map(({ value, label }) => (
              <Button
                key={value}
                type="button"
                variant={kind === value ? "secondary" : "ghost"}
                aria-pressed={kind === value}
                onClick={() => setKind(value)}
              >
                {label}
              </Button>
            ))}
          </div>

          <div className="grid gap-4 sm:grid-cols-[10rem_1fr]">
            <div className="flex flex-col gap-2">
              <Label htmlFor={`${id}-date`}>Date</Label>
              <Input
                id={`${id}-date`}
                name="date"
                type="date"
                required
                max={today}
                defaultValue={workout?.date ?? today}
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor={`${id}-activity`}>Activity</Label>
              <Input
                ref={activityRef}
                id={`${id}-activity`}
                name="activity"
                required
                pattern=".*\S.*"
                title="Name the workout"
                maxLength={100}
                placeholder={kind === "strength" ? "Push day" : "Running"}
                defaultValue={workout?.activity}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <NumberField
              name="duration_min"
              label="Duration (minutes)"
              defaultValue={workout?.duration_min}
              min={1}
              max={600}
              required
            />
            {kind === "cardio" && (
              <NumberField
                name="distance_km"
                label="Distance (km)"
                defaultValue={workout?.distance_km}
                max={500}
              />
            )}
          </div>

          {kind === "strength" && <SetRows rows={rows} exercises={exercises} onChange={setRows} />}

          <div className="flex flex-col gap-2">
            <Label htmlFor={`${id}-notes`}>Notes</Label>
            <Textarea
              id={`${id}-notes`}
              name="notes"
              maxLength={1000}
              defaultValue={workout?.notes ?? ""}
            />
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Button type="submit" size="lg" className="px-4" disabled={save.isPending}>
              {save.isPending ? "Saving…" : workout ? "Update" : "Add workout"}
            </Button>
            {workout && (
              <Button type="button" variant="ghost" size="lg" onClick={onDone}>
                Cancel
              </Button>
            )}
            {save.error && (
              <p role="alert" className="text-destructive">
                {errorMessage(save.error)}
              </p>
            )}
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
