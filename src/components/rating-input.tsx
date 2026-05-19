"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";

interface RatingInputProps {
  value: number;
  onChange: (value: number) => void;
  size?: "sm" | "md" | "lg";
  readonly?: boolean;
}

export function RatingInput({ value, onChange, size = "md", readonly = false }: RatingInputProps) {
  const [hoverValue, setHoverValue] = useState(0);

  const segments = Array.from({ length: 10 }, (_, i) => i + 1);

  const displayValue = hoverValue || value;

  function getColor(segment: number) {
    if (segment > displayValue) return "bg-muted";
    if (displayValue <= 3) return "bg-red-500";
    if (displayValue <= 5) return "bg-orange-500";
    if (displayValue <= 7) return "bg-yellow-500";
    return "bg-emerald-500";
  }

  const heights = {
    sm: "h-2",
    md: "h-3",
    lg: "h-4",
  };

  return (
    <div className="flex items-center gap-1">
      <div className="flex gap-0.5">
        {segments.map((seg) => (
          <button
            key={seg}
            type="button"
            disabled={readonly}
            className={cn(
              "rounded-sm transition-all duration-150 w-4",
              heights[size],
              getColor(seg),
              !readonly && "cursor-pointer hover:scale-110"
            )}
            onMouseEnter={() => !readonly && setHoverValue(seg)}
            onMouseLeave={() => !readonly && setHoverValue(0)}
            onClick={() => !readonly && onChange(seg === value ? 0 : seg)}
          />
        ))}
      </div>
      <span
        className={cn(
          "font-bold tabular-nums ml-1",
          size === "sm" ? "text-xs" : size === "md" ? "text-sm" : "text-base",
          displayValue > 0 ? "text-foreground" : "text-muted-foreground"
        )}
      >
        {displayValue > 0 ? `${displayValue}/10` : "—"}
      </span>
    </div>
  );
}

export function RatingDisplay({ value, size = "sm" }: { value: number | null; size?: "sm" | "md" }) {
  if (!value) return null;

  function getColor(v: number) {
    if (v <= 3) return "text-red-500";
    if (v <= 5) return "text-orange-500";
    if (v <= 7) return "text-yellow-500";
    return "text-emerald-500";
  }

  return (
    <span className={cn("font-bold tabular-nums", size === "sm" ? "text-xs" : "text-sm", getColor(value))}>
      {value}/10
    </span>
  );
}
