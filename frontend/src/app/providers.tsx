"use client";
// "use client": this component runs in the browser. TanStack Query keeps its cache in
// browser memory, so it has to live in a client component.

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useState } from "react";

export function Providers({ children }: { children: React.ReactNode }) {
  // useState(() => ...) creates the cache once per browser tab, not on every re-render.
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          // Data counts as fresh for 30 s; after that it is re-fetched in the background.
          // One retry, so a stopped API shows an error quickly instead of after ~7 s.
          queries: { staleTime: 30_000, retry: 1 },
        },
      }),
  );

  return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>;
}
