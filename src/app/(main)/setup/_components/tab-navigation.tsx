"use client";

import { cn } from "~/lib/utils";

const tabs = [
  { id: "chat", label: "Chat" },
  { id: "call", label: "Call" },
  { id: "import", label: "Import" },
  { id: "connect", label: "Connect" },
] as const;

export type TabId = (typeof tabs)[number]["id"];

interface TabNavigationProps {
  activeTab: TabId;
  onTabChange: (tab: TabId) => void;
}

export function TabNavigation({ activeTab, onTabChange }: TabNavigationProps) {
  return (
    <div className="inline-flex rounded-lg bg-white/5 p-1">
      {tabs.map((tab) => (
        <button
          key={tab.id}
          onClick={() => onTabChange(tab.id)}
          className={cn(
            "rounded-md px-4 py-2 text-sm font-medium transition-all cursor-pointer",
            activeTab === tab.id
              ? "bg-white/10 text-white"
              : "text-gray-400 hover:text-white"
          )}
        >
          {tab.label}
        </button>
      ))}
    </div>
  );
}

