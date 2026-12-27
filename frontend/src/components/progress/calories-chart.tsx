"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import type { CaloriesPoint } from "@/lib/progress";

import { TooltipBox, X_AXIS, Y_AXIS } from "./chart-parts";

export function CaloriesChart({ points }: { points: CaloriesPoint[] }) {
  return (
    <div className="h-64">
      <ResponsiveContainer>
        <BarChart data={points} margin={{ top: 8, right: 8 }} barCategoryGap={2}>
          <CartesianGrid vertical={false} stroke="var(--border)" />
          <XAxis {...X_AXIS} />
          <YAxis {...Y_AXIS} tickFormatter={(value: number) => value.toLocaleString("en-US")} />
          <Tooltip
            cursor={{ fill: "var(--muted)" }}
            content={({ active, payload }) => {
              const point = payload?.[0]?.payload as CaloriesPoint | undefined;
              if (!active || !point || point.calories === null) return null;
              const value = `${point.calories.toLocaleString("en-US")} kcal`;
              return <TooltipBox date={point.date} lines={[{ label: "Eaten", value }]} />;
            }}
          />
          <Bar
            dataKey="calories"
            fill="var(--chart-1)"
            maxBarSize={24}
            radius={[4, 4, 0, 0]}
            isAnimationActive={false}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
