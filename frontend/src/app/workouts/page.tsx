import type { Metadata } from "next";

import { PageHeader } from "@/components/page-header";

export const metadata: Metadata = { title: "Workouts" };

export default function WorkoutsPage() {
  return (
    <PageHeader title="Workouts" description="Coming soon: log strength sessions and cardio." />
  );
}
