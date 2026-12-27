import { Plus, X } from "lucide-react";
import { useId } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { WorkoutSet } from "@/lib/api/workouts";

const MAX_SETS = 200; // same limit as the API

/** One line of the form. Text, not numbers, because that is what input boxes hold. */
export type SetRow = { key: string; exercise: string; reps: string; weight: string };

export function newRow(set?: WorkoutSet): SetRow {
  return {
    key: crypto.randomUUID(), // lets React tell the rows apart when one is removed
    exercise: set?.exercise ?? "",
    reps: set ? String(set.reps) : "",
    weight: set?.weight_kg == null ? "" : String(set.weight_kg),
  };
}

type SetRowsProps = {
  rows: SetRow[];
  exercises: string[];
  onChange: (rows: SetRow[]) => void;
};

/** The editable list of sets. "Add set" copies the last one, since sets often repeat. */
export function SetRows({ rows, exercises, onChange }: SetRowsProps) {
  const listId = useId();

  function change(key: string, changes: Partial<SetRow>) {
    onChange(rows.map((row) => (row.key === key ? { ...row, ...changes } : row)));
  }

  function addSet() {
    const last = rows.at(-1);
    onChange([...rows, last ? { ...last, key: crypto.randomUUID() } : newRow()]);
  }

  return (
    <fieldset className="flex flex-col gap-3">
      <legend className="mb-2 font-medium">Sets</legend>
      {/* Suggests exercises you already logged, so names stay the same over time. */}
      <datalist id={listId}>
        {exercises.map((exercise) => (
          <option key={exercise} value={exercise} />
        ))}
      </datalist>

      {rows.map((row, index) => (
        <div
          key={row.key}
          className="grid grid-cols-[1fr_1fr_auto] gap-2 sm:grid-cols-[1fr_6rem_8rem_auto]"
        >
          <Input
            aria-label={`Set ${index + 1} exercise`}
            placeholder="Exercise"
            className="col-span-3 sm:col-span-1"
            list={listId}
            required
            pattern=".*\S.*"
            title="Name the exercise"
            maxLength={100}
            value={row.exercise}
            onChange={(event) => change(row.key, { exercise: event.target.value })}
          />
          <Input
            aria-label={`Set ${index + 1} reps`}
            placeholder="Reps"
            type="number"
            inputMode="numeric"
            required
            min={0}
            max={1000}
            value={row.reps}
            onChange={(event) => change(row.key, { reps: event.target.value })}
          />
          <Input
            aria-label={`Set ${index + 1} weight in kg, empty for bodyweight`}
            placeholder="kg (optional)"
            type="number"
            inputMode="decimal"
            min={0}
            max={1000}
            step="any"
            value={row.weight}
            onChange={(event) => change(row.key, { weight: event.target.value })}
          />
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label={`Remove set ${index + 1}`}
            onClick={() => onChange(rows.filter((other) => other.key !== row.key))}
          >
            <X />
          </Button>
        </div>
      ))}

      <Button
        type="button"
        variant="outline"
        className="w-fit"
        disabled={rows.length >= MAX_SETS}
        onClick={addSet}
      >
        <Plus /> Add set
      </Button>
    </fieldset>
  );
}
