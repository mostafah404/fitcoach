"use client";

import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import type { WeightPoint } from "@/lib/progress";

import { TooltipBox, X_AXIS, Y_AXIS } from "./chart-parts";

export function WeightChart({ points }: { points: WeightPoint[] }) {
  return (
    <div>
      <div className="h-64">
        <ResponsiveContainer>
          <LineChart data={points} margin={{ top: 8, right: 8 }}>
            <CartesianGrid vertical={false} stroke="var(--border)" />
            <XAxis {...X_AXIS} />
            {/* Not from 0: a 1 kg change must be visible. Fine for a line, not for bars. */}
            <YAxis
              {...Y_AXIS}
              allowDecimals={false}
              domain={[(min: number) => Math.floor(min - 0.5), (max: number) => Math.ceil(max + 0.5)]}
            />
            <Tooltip
              content={({ active, payload }) => {
                const point = payload?.[0]?.payload as WeightPoint | undefined;
                if (!active || !point) return null;
                const lines = [];
                if (point.weight !== null) {
                  lines.push({ label: "Weight", value: `${point.weight} kg` });
                }
                if (point.average !== null) {
                  lines.push({ label: "7-day average", value: `${point.average.toFixed(1)} kg` });
                }
                return <TooltipBox date={point.date} lines={lines} />;
              }}
            />
            {/* Single weigh-ins: quiet dots without a line. The trend is what matters. */}
            <Line
              dataKey="weight"
              stroke="none"
              dot={{ r: 4, fill: "var(--muted-foreground)", stroke: "var(--card)", strokeWidth: 2 }}
              activeDot={{ r: 5, fill: "var(--muted-foreground)" }}
              isAnimationActive={false}
            />
            <Line
              dataKey="average"
              stroke="var(--chart-1)"
              strokeWidth={2}
              dot={false}
              isAnimationActive={false}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
      <div className="mt-2 flex gap-4 text-xs text-muted-foreground">
        <span className="flex items-center gap-2">
          <span className="size-2 rounded-full bg-muted-foreground" /> Weight
        </span>
        <span className="flex items-center gap-2">
          <span className="h-0.5 w-4 bg-chart-1" /> 7-day average
        </span>
      </div>
    </div>
  );
}
