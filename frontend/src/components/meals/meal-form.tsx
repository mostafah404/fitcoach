"use client";

import { useEffect, useId, useRef } from "react";

import { NumberField } from "@/components/number-field";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select";
import { errorMessage } from "@/lib/api/errors";
import { type Meal, type MealType, useSaveMeal } from "@/lib/api/meals";
import { readNumber, readText } from "@/lib/forms";

import { MEAL_TYPES } from "./day-meals";

type MealFormProps = { date: string; meal: Meal | null; onDone: () => void };

/** Adds a meal to `date`, or changes `meal` when one is given. */
export function MealForm({ date, meal, onDone }: MealFormProps) {
  const save = useSaveMeal(meal);
  const typeId = useId();
  const descriptionId = useId();
  const descriptionRef = useRef<HTMLInputElement>(null);

  // After clicking "Edit", jump to the form, which may be below the visible part.
  useEffect(() => {
    if (meal) descriptionRef.current?.focus();
  }, [meal]);

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    save.mutate(
      {
        date,
        meal_type: form.get("meal_type") as MealType,
        description: readText(form, "description") ?? "",
        calories: readNumber(form, "calories") ?? 0,
        protein_g: readNumber(form, "protein_g"),
        carbs_g: readNumber(form, "carbs_g"),
        fat_g: readNumber(form, "fat_g"),
      },
      { onSuccess: onDone },
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>{meal ? "Edit meal" : "Add a meal"}</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="grid gap-4 sm:grid-cols-[10rem_1fr]">
            <div className="flex flex-col gap-2">
              <Label htmlFor={typeId}>Meal</Label>
              <NativeSelect
                id={typeId}
                name="meal_type"
                className="w-full"
                defaultValue={meal?.meal_type ?? guessMealType()}
              >
                {MEAL_TYPES.map(({ value, label }) => (
                  <NativeSelectOption key={value} value={value}>
                    {label}
                  </NativeSelectOption>
                ))}
              </NativeSelect>
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor={descriptionId}>What did you eat?</Label>
              <Input
                ref={descriptionRef}
                id={descriptionId}
                name="description"
                required
                pattern=".*\S.*" // at least one character that isn't a space
                title="Describe the meal"
                maxLength={500}
                placeholder="200 g chicken with rice"
                defaultValue={meal?.description}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            <NumberField
              name="calories"
              label="Calories (kcal)"
              defaultValue={meal?.calories}
              max={10000}
              step={1}
              required
            />
            <NumberField
              name="protein_g"
              label="Protein (g)"
              defaultValue={meal?.protein_g}
              max={1000}
            />
            <NumberField name="carbs_g" label="Carbs (g)" defaultValue={meal?.carbs_g} max={2000} />
            <NumberField name="fat_g" label="Fat (g)" defaultValue={meal?.fat_g} max={1000} />
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Button type="submit" size="lg" className="px-4" disabled={save.isPending}>
              {save.isPending ? "Saving…" : meal ? "Update" : "Add meal"}
            </Button>
            {meal && (
              <Button type="button" variant="ghost" size="lg" onClick={onDone}>
                Cancel
              </Button>
            )}
            {save.error && (
              <p role="alert" className="text-destructive">
                {errorMessage(save.error)}
              </p>
            )}
          </div>
        </form>
      </CardContent>
    </Card>
  );
}

/** Preselects the likely meal from the time of day. */
function guessMealType(): MealType {
  const hour = new Date().getHours();
  if (hour < 11) return "breakfast";
  if (hour < 16) return "lunch";
  if (hour < 18) return "snack";
  return "dinner";
}
