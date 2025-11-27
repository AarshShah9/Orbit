import * as React from "react";
import { cn } from "~/lib/utils";

interface FormFieldProps {
  label: string;
  error?: string;
  children: React.ReactNode;
  className?: string;
  htmlFor?: string;
}

function FormField({ label, error, children, className, htmlFor }: FormFieldProps) {
  return (
    <div className={className}>
      <label
        htmlFor={htmlFor}
        className="mb-2 block text-sm text-gray-400"
      >
        {label}
      </label>
      {children}
      {error && (
        <p className="mt-1.5 text-sm text-red-400">{error}</p>
      )}
    </div>
  );
}

interface FormInputProps extends React.InputHTMLAttributes<HTMLInputElement> {}

const FormInput = React.forwardRef<HTMLInputElement, FormInputProps>(
  ({ className, ...props }, ref) => {
    return (
      <input
        ref={ref}
        className={cn(
          "w-full rounded-lg border border-white/10 bg-white/5 px-4 py-3 text-white placeholder-gray-500 transition-colors focus:border-white/30 focus:outline-none",
          className
        )}
        {...props}
      />
    );
  }
);
FormInput.displayName = "FormInput";

interface FormTextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {}

const FormTextarea = React.forwardRef<HTMLTextAreaElement, FormTextareaProps>(
  ({ className, ...props }, ref) => {
    return (
      <textarea
        ref={ref}
        className={cn(
          "w-full resize-none rounded-lg border border-white/10 bg-white/5 px-4 py-3 text-white placeholder-gray-500 transition-colors focus:border-white/30 focus:outline-none",
          className
        )}
        {...props}
      />
    );
  }
);
FormTextarea.displayName = "FormTextarea";

interface DisplayFieldProps {
  label: string;
  value: string | null | undefined;
  className?: string;
}

function DisplayField({ label, value, className }: DisplayFieldProps) {
  return (
    <div className={className}>
      <p className="mb-1 text-sm text-gray-400">{label}</p>
      <p className="rounded-lg border border-white/10 bg-white/5 px-4 py-3 text-white whitespace-pre-wrap">
        {value || "—"}
      </p>
    </div>
  );
}

export { FormField, FormInput, FormTextarea, DisplayField };

