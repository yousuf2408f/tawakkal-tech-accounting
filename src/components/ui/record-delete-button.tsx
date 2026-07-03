"use client";

import { Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";

interface RecordDeleteButtonProps {
  onClick: () => void;
  label: string;
}

export function RecordDeleteButton({ onClick, label }: RecordDeleteButtonProps) {
  return (
    <Button
      type="button"
      variant="ghost"
      size="icon"
      className="h-9 w-9"
      onClick={onClick}
      aria-label={label}
    >
      <Trash2 className="h-4 w-4 text-red-500" />
    </Button>
  );
}
