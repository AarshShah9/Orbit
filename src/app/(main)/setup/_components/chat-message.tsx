"use client";

import { cn } from "~/lib/utils";

interface ChatMessageProps {
  content: string;
  isUser: boolean;
  timestamp?: Date;
}

export function ChatMessage({ content, isUser }: ChatMessageProps) {
  return (
    <div
      className={cn("flex w-full", isUser ? "justify-end" : "justify-start")}
    >
      <div
        className={cn(
          "max-w-[80%] rounded-2xl px-4 py-3 text-sm leading-relaxed",
          isUser
            ? "bg-white/10 text-white"
            : "bg-white/5 text-gray-300"
        )}
      >
        {content}
      </div>
    </div>
  );
}

