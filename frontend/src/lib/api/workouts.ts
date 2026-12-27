import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { api } from "./client";
import type { components } from "./schema";

export type Workout = components["schemas"]["WorkoutRead"];
export type WorkoutKind = components["schemas"]["WorkoutKind"];
export type WorkoutSet = components["schemas"]["WorkoutSetCreate"];
export type WorkoutValues = components["schemas"]["WorkoutCreate"];

const ALL = ["workouts"];

/** The workouts from `start` to `end`, newest first. */
export function useWorkouts(start: string, end: string) {
  return useQuery({
    queryKey: [...ALL, start, end],
    queryFn: async () => {
      const { data, error } = await api.GET("/workouts", { params: { query: { start, end } } });
      if (error) throw error;
      return data.reverse();
    },
    // While a longer period loads, keep showing the current list instead of a blank box.
    placeholderData: keepPreviousData,
  });
}

/** Changes `existing` (its sets are replaced), otherwise adds a new workout. */
export function useSaveWorkout(existing: Workout | null) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (values: WorkoutValues) => {
      const { data, error } = existing
        ? await api.PATCH("/workouts/{workout_id}", {
            params: { path: { workout_id: existing.id } },
            body: values,
          })
        : await api.POST("/workouts", { body: values });
      if (error) throw error;
      return data;
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: ALL }),
  });
}

export function useDeleteWorkout() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: number) => {
      const { error } = await api.DELETE("/workouts/{workout_id}", {
        params: { path: { workout_id: id } },
      });
      if (error) throw error;
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: ALL }),
  });
}
