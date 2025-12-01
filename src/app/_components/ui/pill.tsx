"use client";

import { cn } from "~/lib/utils";

interface PillProps {
  label: string;
  onRemove?: () => void;
  disabled?: boolean;
  className?: string;
}

export function Pill({ label, onRemove, disabled, className }: PillProps) {
  return (
    <div
      className={cn(
        "flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1.5",
        className
      )}
    >
      <span className="text-sm text-white">{label}</span>
      {onRemove && (
        <button
          type="button"
          onClick={onRemove}
          disabled={disabled}
          className="cursor-pointer text-gray-400 hover:text-red-400 disabled:cursor-not-allowed disabled:opacity-50"
        >
          ×
        </button>
      )}
    </div>
  );
}

