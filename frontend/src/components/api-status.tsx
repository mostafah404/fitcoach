"use client";
// A small badge that asks the API "are you alive?" (GET /health) and shows the answer.

import { useQuery } from "@tanstack/react-query";

import { api } from "@/lib/api/client";

export function ApiStatus() {
  const { data, isPending, isError } = useQuery({
    // The cache key: any component asking for ["health"] shares this one request.
    queryKey: ["health"],
    queryFn: async () => {
      const { data, error } = await api.GET("/health");
      if (error) throw error;
      return data; // TypeScript knows this is { status, version, demo_mode }
    },
    retry: false,
    refetchInterval: 30_000, // ask again every 30 s, so the badge stays true
  });

  if (isPending) return <Badge tone="neutral">Connecting to API…</Badge>;
  if (isError) return <Badge tone="bad">API offline</Badge>;
  return <Badge tone="good">API online · v{data.version}</Badge>;
}

const TONES = {
  neutral: "bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300",
  good: "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300",
  bad: "bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-300",
};

function Badge({ tone, children }: { tone: keyof typeof TONES; children: React.ReactNode }) {
  return (
    <span
      className={`inline-flex w-fit items-center rounded-full px-3 py-1 text-sm ${TONES[tone]}`}
    >
      {children}
    </span>
  );
}
