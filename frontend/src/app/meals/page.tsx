import type { Metadata } from "next";

import { MealsView } from "@/components/meals/meals-view";
import { PageHeader } from "@/components/page-header";

export const metadata: Metadata = { title: "Meals" };

export default function MealsPage() {
  return (
    <>
      <PageHeader title="Meals" description="Log what you eat and see the day's total." />
      <MealsView />
    </>
  );
}
