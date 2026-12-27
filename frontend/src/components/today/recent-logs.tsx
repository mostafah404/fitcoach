"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { type DailyLog, useDailyLogs } from "@/lib/api/daily-logs";
import { errorMessage } from "@/lib/api/errors";
import { addDays, formatDay } from "@/lib/dates";

const DAYS_SHOWN = 14;

type RecentLogsProps = { today: string; onEdit: (date: string) => void };

export function RecentLogs({ today, onEdit }: RecentLogsProps) {
  const start = addDays(today, -(DAYS_SHOWN - 1));
  const { data: logs, isPending, error } = useDailyLogs(start, today);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Last {DAYS_SHOWN} days</CardTitle>
      </CardHeader>
      <CardContent>
        {isPending ? (
          <Skeleton className="h-24 w-full" />
        ) : logs === undefined ? (
          <p role="alert" className="text-destructive">
            {errorMessage(error)}
          </p>
        ) : logs.length === 0 ? (
          <p className="text-muted-foreground">Nothing logged yet. Your first day will appear here.</p>
        ) : (
          <ul className="divide-y">
            {logs.map((log) => (
              <LogRow key={log.id} log={log} onEdit={onEdit} />
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}

function LogRow({ log, onEdit }: { log: DailyLog; onEdit: (date: string) => void }) {
  // `!= null` is true for real values, 0 included, and false for both null and undefined.
  const details = [
    log.weight_kg != null && `${log.weight_kg} kg`,
    log.steps != null && `${log.steps.toLocaleString("en-US")} steps`,
    log.sleep_hours != null && `${log.sleep_hours} h sleep`,
  ].filter(Boolean);

  return (
    <li className="flex items-baseline gap-4 py-3">
      <span className="w-24 shrink-0 font-medium">{formatDay(log.date)}</span>
      <div className="min-w-0 flex-1">
        {details.length > 0 && <p>{details.join(" · ")}</p>}
        {log.notes && <p className="break-words text-muted-foreground">{log.notes}</p>}
      </div>
      <Button
        variant="ghost"
        size="sm"
        aria-label={`Edit ${formatDay(log.date)}`}
        onClick={() => onEdit(log.date)}
      >
        Edit
      </Button>
    </li>
  );
}
