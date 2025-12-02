import { cn } from "~/lib/utils";

type ChipTone = "default" | "subtle";

interface ChipProps {
  label: string;
  tone?: ChipTone;
  className?: string;
}

export function Chip({ label, tone = "default", className }: ChipProps) {
  return (
    <span
      className={cn(
        "rounded-full border border-white/10 px-3 py-1 text-sm font-medium text-gray-100 shadow-sm",
        tone === "subtle" && "border-white/5 bg-white/5 text-gray-200",
        className,
      )}
    >
      {label}
    </span>
  );
}
