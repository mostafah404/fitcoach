// Everything the app does with daily logs, in one place. Components call these hooks and
// don't need to know about URLs or caching.

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { api } from "./client";
import type { components } from "./schema";

export type DailyLog = components["schemas"]["DailyLogRead"];

/** The fields of the form. null means "not filled in". */
export type DailyLogValues = {
  weight_kg: number | null;
  steps: number | null;
  sleep_hours: number | null;
  notes: string | null;
};

// Cache keys. They all start with "daily-logs", so one call can refresh all of them.
const ALL = ["daily-logs"];
const dayKey = (date: string) => [...ALL, "day", date];

async function fetchLogs(start: string, end: string): Promise<DailyLog[]> {
  const { data, error } = await api.GET("/daily-logs", { params: { query: { start, end } } });
  if (error) throw error;
  return data;
}

/** The logs from `start` to `end` (both included), newest first. */
export function useDailyLogs(start: string, end: string) {
  return useQuery({
    queryKey: [...ALL, "range", start, end],
    queryFn: async () => (await fetchLogs(start, end)).reverse(),
  });
}

/** The log for one day, or null if that day has none yet. */
export function useDailyLog(date: string) {
  return useQuery({
    queryKey: dayKey(date),
    queryFn: async () => (await fetchLogs(date, date))[0] ?? null,
  });
}

/** Saves a day: changes the existing log if there is one, otherwise creates it. */
export function useSaveDailyLog(date: string, existing: DailyLog | null) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (values: DailyLogValues) => {
      const { data, error } = existing
        ? await api.PATCH("/daily-logs/{log_id}", {
            params: { path: { log_id: existing.id } },
            body: values,
          })
        : await api.POST("/daily-logs", { body: { date, ...values } });
      if (error) throw error;
      return data;
    },
    onSuccess: (saved) => queryClient.setQueryData(dayKey(date), saved),
    // Success or not, reload every list of logs so the page shows what is in the database.
    onSettled: () => queryClient.invalidateQueries({ queryKey: ALL }),
  });
}

export function useDeleteDailyLog(date: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: number) => {
      const { error } = await api.DELETE("/daily-logs/{log_id}", { params: { path: { log_id: id } } });
      if (error) throw error;
    },
    onSuccess: () => queryClient.setQueryData(dayKey(date), null),
    onSettled: () => queryClient.invalidateQueries({ queryKey: ALL }),
  });
}
