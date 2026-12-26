// The home page. In the App Router, the file src/app/page.tsx is the page at "/".
import { ApiStatus } from "@/components/api-status";

// A React component is a function that returns what to show (JSX: HTML-like syntax).

export default function Home() {
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col justify-center gap-4 px-6 py-24">
      <p className="text-sm font-medium text-orange-600">FitCoach · v0.2.0</p>
      <h1 className="text-4xl font-bold tracking-tight">Your training log is coming.</h1>
      <p className="max-w-prose text-lg text-zinc-600 dark:text-zinc-400">
        Log weight, meals and workouts, see where your progress is heading, and ask an AI
        coach about your own data.
      </p>
      <ApiStatus />
    </main>
  );
}
