// Run with `npm test`. Uses the test runner built into Node, so nothing to install.
import assert from "node:assert/strict";
import { test } from "node:test";

import { addDays } from "./dates.ts";
import { caloriesSeries, eachDay, weightSeries } from "./progress.ts";
import { numberSets, summarizeSets } from "./sets.ts";

test("addDays crosses months, years and the clock change", () => {
  assert.equal(addDays("2026-12-31", 1), "2027-01-01");
  assert.equal(addDays("2028-03-01", -1), "2028-02-29"); // leap year
  assert.equal(eachDay("2026-03-01", "2026-04-30").length, 61);
  assert.equal(eachDay("2026-10-01", "2026-11-30").length, 61);
});

test("weight average uses only the weigh-ins of the last 7 days", () => {
  const logs = [
    { date: "2026-12-01", weight_kg: 90 }, // too old for the 8th
    { date: "2026-12-02", weight_kg: 80 },
    { date: "2026-12-05", weight_kg: null }, // logged steps only that day
    { date: "2026-12-08", weight_kg: 82 },
  ];
  const points = weightSeries(logs, "2026-12-08", "2026-12-09");

  assert.deepEqual(points[0], { date: "2026-12-08", weight: 82, average: 81 });
  assert.deepEqual(points[1], { date: "2026-12-09", weight: null, average: 82 });
});

test("a week without weigh-ins has no average", () => {
  const [point] = weightSeries([{ date: "2026-12-01", weight_kg: 80 }], "2026-12-08", "2026-12-08");
  assert.equal(point.average, null);
});

test("calories are added per day, and a day without meals is null", () => {
  const meals = [
    { date: "2026-12-01", calories: 500 },
    { date: "2026-12-01", calories: 700 },
  ];
  assert.deepEqual(caloriesSeries(meals, "2026-12-01", "2026-12-02"), [
    { date: "2026-12-01", calories: 1200 },
    { date: "2026-12-02", calories: null },
  ]);
});

test("sets are numbered per exercise, ignoring capitals", () => {
  const sets = ["Bench", "dips", "bench"].map((exercise) => ({ exercise, reps: 8 }));
  assert.deepEqual(
    numberSets(sets).map((set) => set.set_no),
    [1, 1, 2],
  );
});

test("sets are summarized per exercise", () => {
  const sets = [
    { exercise: "bench press", reps: 8, weight_kg: 60 },
    { exercise: "dips", reps: 12, weight_kg: null },
    { exercise: "bench press", reps: 6, weight_kg: 62.5 },
  ];
  assert.deepEqual(summarizeSets(sets), ["bench press: 8 × 60 kg, 6 × 62.5 kg", "dips: 12"]);
});
