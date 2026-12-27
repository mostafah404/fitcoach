// Helpers for the sets of a strength workout. No React here, so they are easy to test.

type SetInfo = { exercise: string; reps: number; weight_kg?: number | null };

/** Numbers the sets per exercise: bench 1, bench 2, dips 1, bench 3… */
export function numberSets<T extends SetInfo>(sets: T[]): (T & { set_no: number })[] {
  const counts = new Map<string, number>();
  return sets.map((set) => {
    const name = set.exercise.toLowerCase();
    const set_no = (counts.get(name) ?? 0) + 1;
    counts.set(name, set_no);
    return { ...set, set_no };
  });
}

/** One line per exercise: "bench press: 8 × 60 kg, 6 × 65 kg". No weight = bodyweight. */
export function summarizeSets(sets: SetInfo[]): string[] {
  const groups = new Map<string, { exercise: string; parts: string[] }>();
  for (const { exercise, reps, weight_kg } of sets) {
    const name = exercise.toLowerCase();
    const group = groups.get(name) ?? { exercise, parts: [] };
    group.parts.push(weight_kg == null ? `${reps}` : `${reps} × ${weight_kg} kg`);
    groups.set(name, group);
  }
  return [...groups.values()].map(({ exercise, parts }) => `${exercise}: ${parts.join(", ")}`);
}
