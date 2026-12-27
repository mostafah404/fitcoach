// The page at "/". The page itself is a server component; the interactive part
// (TodayView) runs in the browser.

import type { Metadata } from "next";

import { PageHeader } from "@/components/page-header";
import { TodayView } from "@/components/today/today-view";

// Written in full: the "%s · FitCoach" template only applies to pages in sub-folders.
export const metadata: Metadata = { title: "Today · FitCoach" };

export default function TodayPage() {
  return (
    <>
      <PageHeader title="Today" description="Log your day. Fill in what you have, skip the rest." />
      <TodayView />
    </>
  );
}
