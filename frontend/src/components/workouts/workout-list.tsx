"use client";

import { DeleteButton } from "@/components/delete-button";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { errorMessage } from "@/lib/api/errors";
import { useDeleteWorkout, type Workout } from "@/lib/api/workouts";
import { formatDay } from "@/lib/dates";
import { summarizeSets } from "@/lib/sets";

type WorkoutListProps = {
  workouts: Workout[] | undefined;
  isPending: boolean;
  error: unknown;
  daysShown: number;
  onShowMore: () => void;
  onEdit: (workout: Workout) => void;
  onDeleted: (id: number) => void;
};

export function WorkoutList(props: WorkoutListProps) {
  const { workouts, isPending, error, daysShown, onShowMore, onEdit, onDeleted } = props;
  const remove = useDeleteWorkout();

  return (
    <Card>
      <CardHeader>
        <CardTitle>Last {daysShown} days</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        {isPending ? (
          <Skeleton className="h-24 w-full" />
        ) : workouts === undefined ? (
          <p role="alert" className="text-destructive">
            {errorMessage(error)}
          </p>
        ) : workouts.length === 0 ? (
          <p className="text-muted-foreground">No workouts in this period.</p>
        ) : (
          <ul className="divide-y">
            {workouts.map((workout) => (
              <li key={workout.id} className="flex flex-wrap items-baseline gap-x-4 gap-y-1 py-3">
                <span className="w-24 shrink-0 font-medium">{formatDay(workout.date)}</span>
                <div className="min-w-40 flex-1 break-words">
                  <p>{describe(workout)}</p>
                  {summarizeSets(workout.sets).map((line) => (
                    <p key={line} className="text-muted-foreground">
                      {line}
                    </p>
                  ))}
                  {workout.notes && <p className="text-muted-foreground">{workout.notes}</p>}
                </div>
                <div className="flex">
                  <Button
                    variant="ghost"
                    size="sm"
                    aria-label={`Edit ${workout.activity}, ${formatDay(workout.date)}`}
                    onClick={() => onEdit(workout)}
                  >
                    Edit
                  </Button>
                  <DeleteButton
                    what={`${workout.activity}, ${formatDay(workout.date)}`}
                    isPending={remove.isPending}
                    onConfirm={() =>
                      remove.mutate(workout.id, { onSuccess: () => onDeleted(workout.id) })
                    }
                  />
                </div>
              </li>
            ))}
          </ul>
        )}
        {remove.error && (
          <p role="alert" className="text-destructive">
            {errorMessage(remove.error)}
          </p>
        )}
        <Button variant="outline" className="w-fit" onClick={onShowMore}>
          Show older
        </Button>
      </CardContent>
    </Card>
  );
}

function describe(workout: Workout): string {
  return [
    workout.activity,
    `${workout.duration_min} min`,
    workout.distance_km != null && `${workout.distance_km} km`,
  ]
    .filter(Boolean)
    .join(" · ");
}
