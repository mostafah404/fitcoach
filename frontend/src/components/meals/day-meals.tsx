"use client";

import { DeleteButton } from "@/components/delete-button";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { errorMessage } from "@/lib/api/errors";
import { type Meal, type MealType, useDeleteMeal, useMeals } from "@/lib/api/meals";
import { formatDay } from "@/lib/dates";

export const MEAL_TYPES: { value: MealType; label: string }[] = [
  { value: "breakfast", label: "Breakfast" },
  { value: "lunch", label: "Lunch" },
  { value: "dinner", label: "Dinner" },
  { value: "snack", label: "Snack" },
];

type DayMealsProps = {
  date: string;
  onEdit: (meal: Meal) => void;
  onDeleted: (id: number) => void;
};

/** The day's total and its meals, grouped by breakfast, lunch, dinner and snacks. */
export function DayMeals({ date, onEdit, onDeleted }: DayMealsProps) {
  const { data: meals, isPending, error } = useMeals(date, date);
  const remove = useDeleteMeal();

  return (
    <Card>
      <CardHeader>
        <CardTitle>{formatDay(date)}</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        {isPending ? (
          <Skeleton className="h-24 w-full" />
        ) : meals === undefined ? (
          <p role="alert" className="text-destructive">
            {errorMessage(error)}
          </p>
        ) : meals.length === 0 ? (
          <p className="text-muted-foreground">No meals logged for this day.</p>
        ) : (
          <>
            <DayTotal meals={meals} />
            {MEAL_TYPES.map(({ value, label }) => {
              const group = meals.filter((meal) => meal.meal_type === value);
              if (group.length === 0) return null;
              return (
                <section key={value}>
                  <h3 className="font-medium text-muted-foreground">{label}</h3>
                  <ul className="divide-y">
                    {group.map((meal) => (
                      <li key={meal.id} className="flex flex-wrap items-baseline gap-x-4 py-2">
                        <div className="min-w-40 flex-1">
                          <p className="break-words">{meal.description}</p>
                          <p className="text-muted-foreground">{describe(meal)}</p>
                        </div>
                        <div className="flex">
                          <Button
                            variant="ghost"
                            size="sm"
                            aria-label={`Edit ${meal.description}`}
                            onClick={() => onEdit(meal)}
                          >
                            Edit
                          </Button>
                          <DeleteButton
                            what={meal.description}
                            isPending={remove.isPending}
                            onConfirm={() =>
                              remove.mutate(meal.id, { onSuccess: () => onDeleted(meal.id) })
                            }
                          />
                        </div>
                      </li>
                    ))}
                  </ul>
                </section>
              );
            })}
          </>
        )}
        {remove.error && (
          <p role="alert" className="text-destructive">
            {errorMessage(remove.error)}
          </p>
        )}
      </CardContent>
    </Card>
  );
}

function DayTotal({ meals }: { meals: Meal[] }) {
  const sum = (pick: (meal: Meal) => number | null | undefined) =>
    meals.reduce((total, meal) => total + (pick(meal) ?? 0), 0);
  const macros = [
    { label: "protein", grams: sum((meal) => meal.protein_g) },
    { label: "carbs", grams: sum((meal) => meal.carbs_g) },
    { label: "fat", grams: sum((meal) => meal.fat_g) },
  ].filter(({ grams }) => grams > 0);

  return (
    <div>
      <p className="text-3xl font-bold tracking-tight">
        {sum((meal) => meal.calories).toLocaleString("en-US")}{" "}
        <span className="text-base font-normal text-muted-foreground">kcal</span>
      </p>
      {macros.length > 0 && (
        <p className="text-muted-foreground">
          {macros.map(({ label, grams }) => `${Math.round(grams)} g ${label}`).join(" · ")}
        </p>
      )}
    </div>
  );
}

function describe(meal: Meal): string {
  return [
    `${meal.calories.toLocaleString("en-US")} kcal`,
    meal.protein_g != null && `${meal.protein_g} g protein`,
    meal.carbs_g != null && `${meal.carbs_g} g carbs`,
    meal.fat_g != null && `${meal.fat_g} g fat`,
  ]
    .filter(Boolean)
    .join(" · ");
}
