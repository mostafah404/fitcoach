import type { Metadata } from "next";

import { PageHeader } from "@/components/page-header";
import { WorkoutsView } from "@/components/workouts/workouts-view";

export const metadata: Metadata = { title: "Workouts" };

export default function WorkoutsPage() {
  return (
    <>
      <PageHeader title="Workouts" description="Log strength sessions and cardio." />
      <WorkoutsView />
    </>
  );
}
