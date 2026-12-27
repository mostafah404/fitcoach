import { ChevronLeft, ChevronRight } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { addDays } from "@/lib/dates";

type DayPickerProps = { date: string; today: string; onChange: (date: string) => void };

/** Previous day, a date box, next day. Days after today can't be picked. */
export function DayPicker({ date, today, onChange }: DayPickerProps) {
  return (
    <div className="flex items-center gap-1">
      <Button
        type="button"
        variant="outline"
        size="icon"
        aria-label="Previous day"
        onClick={() => onChange(addDays(date, -1))}
      >
        <ChevronLeft />
      </Button>
      <Input
        type="date"
        aria-label="Date"
        className="w-40"
        value={date}
        max={today}
        onChange={(event) => {
          const picked = event.target.value;
          if (picked && picked <= today) onChange(picked);
        }}
      />
      <Button
        type="button"
        variant="outline"
        size="icon"
        aria-label="Next day"
        disabled={date >= today}
        onClick={() => onChange(addDays(date, 1))}
      >
        <ChevronRight />
      </Button>
    </div>
  );
}
