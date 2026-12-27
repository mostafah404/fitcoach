// Settings and pieces shared by the charts, so they look the same.

import { formatDay } from "@/lib/dates";

const TICK = { fill: "var(--muted-foreground)", fontSize: 12 };

export const X_AXIS = {
  dataKey: "date",
  tickFormatter: (date: string) => formatDay(date).replace(/^\w+,? /, ""), // "26 Dec"
  tick: TICK,
  tickLine: false,
  axisLine: { stroke: "var(--border)" },
  minTickGap: 32,
};

export const Y_AXIS = { tick: TICK, tickLine: false, axisLine: false, width: 48 };

type TooltipBoxProps = { date: string; lines: { label: string; value: string }[] };

export function TooltipBox({ date, lines }: TooltipBoxProps) {
  return (
    <div className="rounded-lg border bg-popover px-3 py-2 text-xs text-popover-foreground shadow-md">
      <p className="font-medium">{formatDay(date)}</p>
      {lines.map(({ label, value }) => (
        <p key={label} className="flex justify-between gap-4">
          <span className="text-muted-foreground">{label}</span>
          <span className="tabular-nums">{value}</span>
        </p>
      ))}
    </div>
  );
}
