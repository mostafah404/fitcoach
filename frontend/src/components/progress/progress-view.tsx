"use client";

import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useDailyLogs } from "@/lib/api/daily-logs";
import { useMeals } from "@/lib/api/meals";
import { addDays, useToday } from "@/lib/dates";
import { averageStart, caloriesSeries, mean, weightSeries } from "@/lib/progress";

import { CaloriesChart } from "./calories-chart";
import { ChartCard } from "./chart-card";
import { WeightChart } from "./weight-chart";

const PERIODS = [30, 90];

export function ProgressView() {
  const today = useToday();
  const [days, setDays] = useState(PERIODS[0]);

  if (today === null) return <Skeleton className="h-96 w-full" />;

  return (
    <div className="flex flex-col gap-6">
      {/* One period for all the charts, so they can be compared. */}
      <div role="group" aria-label="Period" className="flex gap-1">
        {PERIODS.map((period) => (
          <Button
            key={period}
            variant={days === period ? "secondary" : "ghost"}
            aria-pressed={days === period}
            onClick={() => setDays(period)}
          >
            {period} days
          </Button>
        ))}
      </div>
      <WeightCard start={addDays(today, -(days - 1))} end={today} />
      <CaloriesCard start={addDays(today, -(days - 1))} end={today} />
    </div>
  );
}

type PeriodProps = { start: string; end: string };

function WeightCard({ start, end }: PeriodProps) {
  // Loads 6 extra days, so the 7-day average is right from the first day shown.
  const { data: logs, isPending, error } = useDailyLogs(averageStart(start), end);
  const points = weightSeries(logs ?? [], start, end);
  const averages = points.map((point) => point.average).filter((value) => value !== null);

  const latest = averages.at(-1);
  const change = latest === undefined ? 0 : latest - averages[0];

  return (
    <ChartCard
      title="Weight"
      headline={latest === undefined ? null : `${latest.toFixed(1)} kg`}
      note={`7-day average, ${change > 0 ? "+" : ""}${change.toFixed(1)} kg in this period`}
      isPending={isPending}
      error={logs === undefined ? error : null}
      emptyText="Log your weight on the Today page and it will appear here."
      columns={["Weight (kg)", "7-day average (kg)"]}
      rows={points
        .filter((point) => point.weight !== null)
        .map(({ date, weight, average }) => ({
          date,
          values: [String(weight), average?.toFixed(1) ?? ""],
        }))}
    >
      <WeightChart points={points} />
    </ChartCard>
  );
}

function CaloriesCard({ start, end }: PeriodProps) {
  const { data: meals, isPending, error } = useMeals(start, end);
  const points = caloriesSeries(meals ?? [], start, end);
  const logged = points.map((point) => point.calories).filter((value) => value !== null);
  const average = mean(logged);

  return (
    <ChartCard
      title="Calories eaten"
      headline={average === null ? null : `${Math.round(average).toLocaleString("en-US")} kcal`}
      note={`average per day, over ${logged.length} logged ${logged.length === 1 ? "day" : "days"}`}
      isPending={isPending}
      error={meals === undefined ? error : null}
      emptyText="Log your meals and your daily totals will appear here."
      columns={["Calories (kcal)"]}
      rows={points
        .filter((point) => point.calories !== null)
        .map(({ date, calories }) => ({
          date,
          values: [(calories ?? 0).toLocaleString("en-US")],
        }))}
    >
      <CaloriesChart points={points} />
    </ChartCard>
  );
}
