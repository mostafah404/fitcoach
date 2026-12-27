import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { api } from "./client";
import type { components } from "./schema";

export type Meal = components["schemas"]["MealRead"];
export type MealType = components["schemas"]["MealType"];
/** What the form sends. */
export type MealValues = Pick<
  components["schemas"]["MealCreate"],
  "date" | "meal_type" | "description" | "calories" | "protein_g" | "carbs_g" | "fat_g"
>;

const ALL = ["meals"];

/** The meals from `start` to `end`, both days included. */
export function useMeals(start: string, end: string) {
  return useQuery({
    queryKey: [...ALL, start, end],
    queryFn: async () => {
      const { data, error } = await api.GET("/meals", { params: { query: { start, end } } });
      if (error) throw error;
      return data;
    },
  });
}

/** Changes `existing` if given, otherwise adds a new meal. */
export function useSaveMeal(existing: Meal | null) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (values: MealValues) => {
      const { data, error } = existing
        ? await api.PATCH("/meals/{meal_id}", {
            params: { path: { meal_id: existing.id } },
            body: values,
          })
        : await api.POST("/meals", { body: { ...values, source: "manual" } });
      if (error) throw error;
      return data;
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: ALL }),
  });
}

export function useDeleteMeal() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: number) => {
      const { error } = await api.DELETE("/meals/{meal_id}", { params: { path: { meal_id: id } } });
      if (error) throw error;
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: ALL }),
  });
}
