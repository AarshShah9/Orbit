import { cn } from "~/lib/utils";

interface SocialPillProps {
  label: string;
  url: string;
  colors: string;
  className?: string;
}

export function SocialPill({ label, url, colors, className }: SocialPillProps) {
  const initials = label.slice(0, 2).toUpperCase();

  return (
    <a
      href={url}
      target="_blank"
      rel="noreferrer noopener"
      className={cn(
        "group flex items-center gap-3 rounded-full border border-white/10 bg-black/40 px-4 py-2 text-sm font-semibold text-gray-100 transition hover:-translate-y-0.5 hover:border-white/20 hover:bg-white/5",
        className,
      )}
    >
      <span
        className={cn(
          "flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br text-sm text-white shadow-lg shadow-black/30 transition group-hover:scale-[1.03]",
          colors,
        )}
      >
        {initials}
      </span>
      <span className="truncate">{label}</span>
    </a>
  );
}
