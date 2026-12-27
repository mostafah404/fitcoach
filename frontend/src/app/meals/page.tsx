import type { Metadata } from "next";

import { PageHeader } from "@/components/page-header";

export const metadata: Metadata = { title: "Meals" };

export default function MealsPage() {
  return <PageHeader title="Meals" description="Coming soon: log what you eat and see your calories." />;
}
