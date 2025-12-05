"use client";

import { createContext, useCallback, useMemo, useState } from "react";
import { cn } from "~/lib/utils";

type ToastVariant = "success" | "error" | "info";

type Toast = {
  id: string;
  title: string;
  description?: string;
  variant?: ToastVariant;
};

type ToastContextValue = {
  toast: (options: Omit<Toast, "id">) => void;
};

export const ToastContext = createContext<ToastContextValue | undefined>(undefined);

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const toast = useCallback((options: Omit<Toast, "id">) => {
    const id = crypto.randomUUID();
    const next: Toast = { id, ...options };
    setToasts((prev) => [...prev, next]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  }, []);

  const value = useMemo(() => ({ toast }), [toast]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div className="fixed inset-x-0 top-4 z-[100] flex justify-center px-4 sm:justify-end sm:px-6">
        <div className="flex w-full max-w-sm flex-col gap-3">
          {toasts.map((t) => (
            <div
              key={t.id}
              className={cn(
                "overflow-hidden rounded-lg border px-4 py-3 shadow-lg backdrop-blur-md",
                t.variant === "success" && "border-green-500/30 bg-green-500/10 text-green-100",
                t.variant === "error" && "border-red-500/30 bg-red-500/10 text-red-100",
                (!t.variant || t.variant === "info") && "border-white/15 bg-white/10 text-white"
              )}
            >
              <p className="text-sm font-semibold">{t.title}</p>
              {t.description && <p className="mt-1 text-xs text-gray-200">{t.description}</p>}
            </div>
          ))}
        </div>
      </div>
    </ToastContext.Provider>
  );
}
