"use client";

import { useId, useState } from "react";

import { DayPicker } from "@/components/day-picker";
import { DeleteButton } from "@/components/delete-button";
import { NumberField } from "@/components/number-field";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import {
  type DailyLog,
  type DailyLogValues,
  useDailyLog,
  useDeleteDailyLog,
  useSaveDailyLog,
} from "@/lib/api/daily-logs";
import { errorMessage } from "@/lib/api/errors";
import { formatDay } from "@/lib/dates";
import { readNumber, readText } from "@/lib/forms";

type DayFormProps = {
  date: string;
  today: string;
  onDateChange: (date: string) => void;
};

/** The card: picks the day, loads its log, then shows the fields. */
export function DayForm({ date, today, onDateChange }: DayFormProps) {
  const { data: log, isPending, error } = useDailyLog(date);
  // Goes up by one after a delete, which gives the form a new `key` and so empties it.
  const [deletions, setDeletions] = useState(0);

  return (
    <Card>
      <CardHeader>
        <CardTitle>{date === today ? `Today, ${formatDay(date)}` : formatDay(date)}</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <DayPicker date={date} today={today} onChange={onDateChange} />

        {isPending ? (
          <Skeleton className="h-56 w-full" />
        ) : log === undefined ? (
          // Only when the day never loaded. If a later refresh fails, the form must stay,
          // otherwise the user would lose what they typed.
          <p role="alert" className="text-destructive">
            {errorMessage(error)}
          </p>
        ) : (
          // A new `key` makes React start a fresh form, so one day's numbers never
          // stay in the fields when another day is opened.
          <DayFields
            key={`${date}-${deletions}`}
            date={date}
            log={log}
            onDeleted={() => setDeletions((count) => count + 1)}
          />
        )}
      </CardContent>
    </Card>
  );
}

type DayFieldsProps = { date: string; log: DailyLog | null; onDeleted: () => void };

function DayFields({ date, log, onDeleted }: DayFieldsProps) {
  const save = useSaveDailyLog(date, log);
  const remove = useDeleteDailyLog(date);
  const notesId = useId();
  const [isEmpty, setIsEmpty] = useState(false);

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); // the browser would otherwise reload the page
    const values = readValues(new FormData(event.currentTarget));

    const nothingFilledIn = Object.values(values).every((value) => value === null);
    setIsEmpty(nothingFilledIn);
    if (!nothingFilledIn) save.mutate(values);
  }

  function clearMessages() {
    setIsEmpty(false);
    if (!save.isPending) save.reset();
  }

  return (
    // The limits (min, max) match the API's. The browser checks them before sending.
    <form onSubmit={handleSubmit} onChange={clearMessages} className="flex flex-col gap-4">
      <div className="grid gap-4 sm:grid-cols-3">
        <NumberField
          name="weight_kg"
          label="Weight (kg)"
          defaultValue={log?.weight_kg}
          min={20.1}
          max={399.9}
        />
        <NumberField name="steps" label="Steps" defaultValue={log?.steps} max={150000} step={1} />
        <NumberField
          name="sleep_hours"
          label="Sleep (hours)"
          defaultValue={log?.sleep_hours}
          max={24}
        />
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor={notesId}>Notes</Label>
        <Textarea id={notesId} name="notes" maxLength={1000} defaultValue={log?.notes ?? ""} />
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <Button type="submit" size="lg" className="px-4" disabled={save.isPending}>
          {save.isPending ? "Saving…" : log ? "Update" : "Save"}
        </Button>
        {log && (
          <DeleteButton
            what={formatDay(date)}
            isPending={remove.isPending}
            onConfirm={() => remove.mutate(log.id, { onSuccess: onDeleted })}
          />
        )}
        {save.isSuccess && (
          <p role="status" className="text-emerald-700 dark:text-emerald-400">
            Saved
          </p>
        )}
        {isEmpty && (
          <p role="alert" className="text-destructive">
            Fill in at least one field.
          </p>
        )}
        {(save.error ?? remove.error) && (
          <p role="alert" className="text-destructive">
            {errorMessage(save.error ?? remove.error)}
          </p>
        )}
      </div>
    </form>
  );
}

function readValues(form: FormData): DailyLogValues {
  return {
    weight_kg: readNumber(form, "weight_kg"),
    steps: readNumber(form, "steps"),
    sleep_hours: readNumber(form, "sleep_hours"),
    notes: readText(form, "notes"),
  };
}
