import * as React from "react";
import { cn } from "~/lib/utils";

type AlertVariant = "success" | "error";

interface AlertProps {
  variant: AlertVariant;
  message: string;
  className?: string;
}

const variantStyles: Record<AlertVariant, string> = {
  success: "border-green-500/20 bg-green-500/10 text-green-400",
  error: "border-red-500/20 bg-red-500/10 text-red-400",
};

function Alert({ variant, message, className }: AlertProps) {
  return (
    <div
      className={cn(
        "rounded-lg border px-4 py-3",
        variantStyles[variant],
        className
      )}
    >
      <p className="text-sm">{message}</p>
    </div>
  );
}

export { Alert };

