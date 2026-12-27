// Prepares the numbers behind the charts. No React here, so they are easy to test.

import { addDays } from "./dates.ts";

const AVERAGE_DAYS = 7;

export type WeightPoint = { date: string; weight: number | null; average: number | null };
export type CaloriesPoint = { date: string; calories: number | null };

/** Every date from `start` to `end`, both included. */
export function eachDay(start: string, end: string): string[] {
  const days: string[] = [];
  for (let day = start; day <= end; day = addDays(day, 1)) days.push(day);
  return days;
}

/** The first day of data needed so the average is already right on the first day shown. */
export function averageStart(start: string): string {
  return addDays(start, -(AVERAGE_DAYS - 1));
}

/**
 * One point per day: the weigh-in, and the average of the weigh-ins in the last 7 days.
 *
 * Body weight jumps 1-2 kg from day to day because of water and food. The average
 * removes most of that noise and shows the real trend.
 */
export function weightSeries(
  logs: { date: string; weight_kg?: number | null }[],
  start: string,
  end: string,
): WeightPoint[] {
  const weights = new Map(logs.map((log) => [log.date, log.weight_kg ?? null]));

  return eachDay(start, end).map((date) => {
    const recent = eachDay(averageStart(date), date)
      .map((day) => weights.get(day) ?? null)
      .filter((weight) => weight !== null);
    return {
      date,
      weight: weights.get(date) ?? null,
      average: mean(recent),
    };
  });
}

/** Total calories per day. A day without meals is null (not logged), never 0. */
export function caloriesSeries(
  meals: { date: string; calories: number }[],
  start: string,
  end: string,
): CaloriesPoint[] {
  const totals = new Map<string, number>();
  for (const { date, calories } of meals) totals.set(date, (totals.get(date) ?? 0) + calories);
  return eachDay(start, end).map((date) => ({ date, calories: totals.get(date) ?? null }));
}

export function mean(values: number[]): number | null {
  if (values.length === 0) return null;
  return values.reduce((sum, value) => sum + value, 0) / values.length;
}
