"use client";

import { useState } from "react";
import { TabNavigation, type TabId } from "./_components/tab-navigation";
import { ChatSection } from "./_components/chat-section";
import { ImportSection } from "./_components/import-section";
import { CallSection } from "./_components/call-section";

export default function SetupPage() {
  const [activeTab, setActiveTab] = useState<TabId>("chat");

  return (
    <div className="mx-auto flex h-[calc(100vh-theme(spacing.40))] max-w-3xl flex-col">
      {/* Header */}
      <div className="mb-6 text-center">
        <h1 className="mb-4 text-lg font-medium text-white">
          Help the AI understand you better to create meaningful connections
        </h1>
        <TabNavigation activeTab={activeTab} onTabChange={setActiveTab} />
      </div>

      {/* Content Area */}
      {activeTab === "chat" && <ChatSection />}
      {activeTab === "import" && <ImportSection />}
      {activeTab === "call" && <CallSection />}
      {activeTab === "connect" && (
        <div className="flex flex-1 items-center justify-center">
          <p className="text-gray-500">Coming soon</p>
        </div>
      )}
    </div>
  );
}
