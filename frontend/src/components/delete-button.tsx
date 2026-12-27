"use client";

import { useState } from "react";

import { Button } from "@/components/ui/button";

type DeleteButtonProps = { what: string; isPending: boolean; onConfirm: () => void };

/** Deleting can't be undone, so the first click only asks; the second one deletes. */
export function DeleteButton({ what, isPending, onConfirm }: DeleteButtonProps) {
  const [isAsking, setIsAsking] = useState(false);

  if (!isAsking) {
    return (
      <Button
        type="button"
        variant="ghost"
        size="sm"
        aria-label={`Delete ${what}`}
        onClick={() => setIsAsking(true)}
      >
        Delete
      </Button>
    );
  }

  return (
    <span className="flex gap-1">
      <Button
        type="button"
        variant="destructive"
        size="sm"
        disabled={isPending}
        aria-label={`Yes, delete ${what}`}
        onClick={() => {
          onConfirm();
          setIsAsking(false);
        }}
      >
        Yes, delete
      </Button>
      <Button type="button" variant="ghost" size="sm" onClick={() => setIsAsking(false)}>
        Cancel
      </Button>
    </span>
  );
}
