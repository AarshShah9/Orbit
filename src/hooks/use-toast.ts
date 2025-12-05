import { useContext } from "react";
import { ToastContext } from "~/app/_components/ui/toast-provider";

export const useToast = () => {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    throw new Error("useToast must be used within a ToastProvider");
  }
  return ctx;
};
