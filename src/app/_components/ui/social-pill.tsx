import { cn } from "~/lib/utils";
import { FaInstagram, FaTwitter, FaTwitch, FaFacebookF, FaGlobe } from "react-icons/fa";

interface SocialPillProps {
  label: string;
  url: string;
  colors: string;
  className?: string;
}

function getSocialIcon(label: string) {
  const lowerLabel = label.toLowerCase();

  if (lowerLabel.includes("instagram")) return <FaInstagram className="h-5 w-5" />;
  if (lowerLabel.includes("twitter") || lowerLabel.includes("x /")) return <FaTwitter className="h-5 w-5" />;
  if (lowerLabel.includes("twitch")) return <FaTwitch className="h-5 w-5" />;
  if (lowerLabel.includes("facebook")) return <FaFacebookF className="h-5 w-5" />;
  if (lowerLabel.includes("portfolio") || lowerLabel.includes("website")) return <FaGlobe className="h-5 w-5" />;

  // Fallback to initials
  return <span className="text-sm">{label.slice(0, 2).toUpperCase()}</span>;
}

export function SocialPill({ label, url, colors, className }: SocialPillProps) {
  const icon = getSocialIcon(label);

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
          "flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br text-white shadow-lg shadow-black/30 transition group-hover:scale-[1.03]",
          colors,
        )}
      >
        {icon}
      </span>
      <span className="truncate">{label}</span>
    </a>
  );
}
