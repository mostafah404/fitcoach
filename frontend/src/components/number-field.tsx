import { useId } from "react";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type NumberFieldProps = {
  name: string;
  label: string;
  defaultValue: number | null | undefined;
  max: number;
  min?: number;
  step?: number | "any";
  required?: boolean;
};

/** A labelled number box. The browser checks min, max and required before submitting. */
export function NumberField(props: NumberFieldProps) {
  const { name, label, defaultValue, max, min = 0, step = "any", required = false } = props;
  // A unique id: Next.js keeps visited pages in memory, so two forms can exist at once.
  const id = useId();

  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor={id}>{label}</Label>
      <Input
        id={id}
        name={name}
        type="number"
        inputMode={step === 1 ? "numeric" : "decimal"} // which keyboard a phone shows
        min={min}
        max={max}
        step={step}
        required={required}
        defaultValue={defaultValue ?? ""}
      />
    </div>
  );
}
