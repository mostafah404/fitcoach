import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";

import { AppShell } from "@/components/app-shell";

import "./globals.css";
import { Providers } from "./providers";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

// Shown in the browser tab and in search results / link previews.
export const metadata: Metadata = {
  // Pages set their own title; "%s" is replaced by it, e.g. "Meals · FitCoach".
  title: { default: "FitCoach", template: "%s · FitCoach" },
  description: "Log weight, meals and workouts, forecast your progress, and chat with an AI coach.",
};

// The root layout wraps EVERY page: whatever page is open is passed in as `children`.
export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full">
        <Providers>
          <AppShell>{children}</AppShell>
        </Providers>
      </body>
    </html>
  );
}
