import type { Metadata } from "next";

import { PageHeader } from "@/components/page-header";
import { ProgressView } from "@/components/progress/progress-view";

export const metadata: Metadata = { title: "Progress" };

export default function ProgressPage() {
  return (
    <>
      <PageHeader title="Progress" description="Your weight and calories over time." />
      <ProgressView />
    </>
  );
}
