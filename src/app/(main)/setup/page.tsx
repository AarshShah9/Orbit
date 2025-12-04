"use client";

import { useEffect, useRef, useState } from "react";
import { api } from "~/trpc/react";
import { TabNavigation, type TabId } from "./_components/tab-navigation";
import { ChatMessage } from "./_components/chat-message";
import { ChatInput } from "./_components/chat-input";
import { CallSection } from "./_components/call-section";

const INITIAL_MESSAGE =
  "Hi! I'm here to learn about you. Tell me about your interests, hobbies, or anything you'd like to share!";

interface Message {
  id: number | string;
  type: "USER" | "AI";
  content: string;
}

export default function SetupPage() {
  const [activeTab, setActiveTab] = useState<TabId>("chat");
  const [messages, setMessages] = useState<Message[]>([]);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Fetch existing messages
  const { data: existingMessages, isLoading } =
    api.aiSetup.getMessages.useQuery();

  // Send message mutation
  const sendMessage = api.aiSetup.sendMessage.useMutation({
    onSuccess: (data) => {
      // Add AI response to messages
      setMessages((prev) => [
        ...prev,
        {
          id: data.messageId,
          type: "AI",
          content: data.reply,
        },
      ]);
    },
  });

  // Initialize messages from database or with initial message
  useEffect(() => {
    if (existingMessages) {
      if (existingMessages.length === 0) {
        // No existing messages, show initial AI greeting
        setMessages([
          {
            id: "initial",
            type: "AI",
            content: INITIAL_MESSAGE,
          },
        ]);
      } else {
        setMessages(existingMessages);
      }
    }
  }, [existingMessages]);

  // Auto-scroll to bottom when messages change
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSendMessage = (content: string) => {
    // Add user message to UI immediately
    const tempId = `temp-${Date.now()}`;
    setMessages((prev) => [
      ...prev,
      {
        id: tempId,
        type: "USER",
        content,
      },
    ]);

    // Send to backend
    sendMessage.mutate({ message: content });
  };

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
      {activeTab === "chat" ? (
        <div className="flex min-h-0 flex-1 flex-col">
          {/* Messages */}
          <div className="flex-1 space-y-4 overflow-y-auto pb-4">
            {isLoading ? (
              <div className="flex justify-center py-8">
                <div className="h-6 w-6 animate-spin rounded-full border-2 border-white/20 border-t-white" />
              </div>
            ) : (
              messages.map((message) => (
                <ChatMessage
                  key={message.id}
                  content={message.content}
                  isUser={message.type === "USER"}
                />
              ))
            )}
            {sendMessage.isPending && (
              <div className="flex justify-start">
                <div className="max-w-[80%] rounded-2xl bg-white/5 px-4 py-3">
                  <div className="flex items-center gap-2">
                    <div className="h-2 w-2 animate-bounce rounded-full bg-gray-400 [animation-delay:-0.3s]" />
                    <div className="h-2 w-2 animate-bounce rounded-full bg-gray-400 [animation-delay:-0.15s]" />
                    <div className="h-2 w-2 animate-bounce rounded-full bg-gray-400" />
                  </div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input */}
          <div className="shrink-0 pt-4">
            <ChatInput
              onSend={handleSendMessage}
              disabled={sendMessage.isPending}
            />
          </div>
        </div>
      ) : activeTab === "call" ? (
        <CallSection />
      ) : (
        <div className="flex flex-1 items-center justify-center">
          <p className="text-gray-500">Coming soon</p>
        </div>
      )}
    </div>
  );
}
