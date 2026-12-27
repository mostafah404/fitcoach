import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { errorMessage } from "@/lib/api/errors";
import { formatDay } from "@/lib/dates";

type ChartCardProps = {
  title: string;
  /** The big number, or null when there is no data yet. */
  headline: string | null;
  note: string;
  isPending: boolean;
  error: unknown;
  emptyText: string;
  columns: string[];
  rows: { date: string; values: string[] }[];
  children: React.ReactNode;
};

/** The frame of a chart: main number, loading, error and empty states, and a table. */
export function ChartCard(props: ChartCardProps) {
  const { title, headline, note, isPending, error, emptyText, columns, rows, children } = props;

  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        {isPending ? (
          <Skeleton className="h-64 w-full" />
        ) : error ? (
          <p role="alert" className="text-destructive">
            {errorMessage(error)}
          </p>
        ) : headline === null ? (
          <p className="text-muted-foreground">{emptyText}</p>
        ) : (
          <>
            <div>
              <p className="text-3xl font-bold tracking-tight">{headline}</p>
              <p className="text-muted-foreground">{note}</p>
            </div>
            {children}
            {/* The same numbers as text, for screen readers and exact values. */}
            <details>
              <summary className="cursor-pointer text-muted-foreground">Show as table</summary>
              <table className="mt-2 w-full text-left tabular-nums">
                <thead>
                  <tr className="border-b">
                    <th className="py-1 font-medium">Day</th>
                    {columns.map((column) => (
                      <th key={column} className="py-1 font-medium">
                        {column}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {rows.toReversed().map(({ date, values }) => (
                    <tr key={date} className="border-b last:border-0">
                      <td className="py-1">{formatDay(date)}</td>
                      {values.map((value, index) => (
                        <td key={columns[index]} className="py-1">
                          {value}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </details>
          </>
        )}
      </CardContent>
    </Card>
  );
}
