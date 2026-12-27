"use client";

import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import {
  type DailyLog,
  type DailyLogValues,
  useDailyLog,
  useSaveDailyLog,
} from "@/lib/api/daily-logs";
import { errorMessage } from "@/lib/api/errors";
import { formatDay } from "@/lib/dates";

type DayFormProps = {
  date: string;
  today: string;
  onDateChange: (date: string) => void;
};

/** The card: picks the day, loads its log, then shows the fields. */
export function DayForm({ date, today, onDateChange }: DayFormProps) {
  const { data: log, isPending, error } = useDailyLog(date);

  return (
    <Card>
      <CardHeader>
        <CardTitle>{date === today ? `Today, ${formatDay(date)}` : formatDay(date)}</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <div className="flex flex-col gap-2">
          <Label htmlFor="date">Date</Label>
          <Input
            id="date"
            type="date"
            className="w-44"
            value={date}
            max={today}
            onChange={(event) => {
              const picked = event.target.value;
              if (picked && picked <= today) onDateChange(picked);
            }}
          />
        </div>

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
          <DayFields key={date} date={date} log={log} />
        )}
      </CardContent>
    </Card>
  );
}

function DayFields({ date, log }: { date: string; log: DailyLog | null }) {
  const save = useSaveDailyLog(date, log);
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
        <Label htmlFor="notes">Notes</Label>
        <Textarea id="notes" name="notes" maxLength={1000} defaultValue={log?.notes ?? ""} />
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <Button type="submit" size="lg" className="px-4" disabled={save.isPending}>
          {save.isPending ? "Saving…" : log ? "Update" : "Save"}
        </Button>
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
        {save.isError && (
          <p role="alert" className="text-destructive">
            {errorMessage(save.error)}
          </p>
        )}
      </div>
    </form>
  );
}

type NumberFieldProps = {
  name: string;
  label: string;
  defaultValue: number | null | undefined;
  max: number;
  min?: number;
  step?: number | "any";
};

function NumberField({ name, label, defaultValue, max, min = 0, step = "any" }: NumberFieldProps) {
  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor={name}>{label}</Label>
      <Input
        id={name}
        name={name}
        type="number"
        inputMode={step === 1 ? "numeric" : "decimal"} // which keyboard a phone shows
        min={min}
        max={max}
        step={step}
        defaultValue={defaultValue ?? ""}
      />
    </div>
  );
}

/** Form fields are always text: "" means not filled in, "81.4" becomes the number 81.4. */
function readValues(form: FormData): DailyLogValues {
  const text = (name: string) => String(form.get(name) ?? "").trim();
  const number = (name: string) => (text(name) === "" ? null : Number(text(name)));

  return {
    weight_kg: number("weight_kg"),
    steps: number("steps"),
    sleep_hours: number("sleep_hours"),
    notes: text("notes") || null,
  };
}
