"use client";

import { useState, useEffect, useRef } from "react";
import { api } from "~/trpc/react";

const tabs: { id: "chat" | "call" | "import" | "connect"; label: string }[] = [
  { id: "chat", label: "Chat" },
  { id: "call", label: "Call" },
  { id: "import", label: "Import" },
  // { id: "connect", label: "Connect" },
] as const;

type TabId = (typeof tabs)[number]["id"];

type Message = {
  role: "user" | "assistant";
  content: string;
};

export default function SetupPage() {
  const [activeTab, setActiveTab] = useState<TabId>("chat");
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [isSending, setIsSending] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const [callTranscript, setCallTranscript] = useState("");
  const [callResponse, setCallResponse] = useState<string | null>(null);
  const [isCalling, setIsCalling] = useState(false);
  const [importStatus, setImportStatus] = useState<string | null>(null);
  const [isImporting, setIsImporting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const historyQuery = api.aiSetup.getHistory.useQuery(undefined, {
    refetchOnWindowFocus: false,
  });

  const chatMutation = api.aiSetup.chat.useMutation();
  const callMutation = api.aiSetup.processVoice.useMutation();
  const importMutation = api.aiSetup.import.useMutation();

  useEffect(() => {
    if (historyQuery.data && historyQuery.data.length > 0 && messages.length === 0) {
      setMessages(historyQuery.data);
    } else if (!historyQuery.isLoading && messages.length === 0) {
      setMessages([
        {
          role: "assistant",
          content:
            "Hi, I am your Orbit AI assistant. Tell me about your interests, hobbies, and what you enjoy so I can help set up your profile.",
        },
      ]);
    }
  }, [historyQuery.data, historyQuery.isLoading, messages.length]);

  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || isSending) {
      return;
    }

    const newMessage: Message = {
      role: "user",
      content: input.trim(),
    };

    const nextMessages = [...messages, newMessage];
    setMessages(nextMessages);
    setInput("");
    setIsSending(true);

    try {
      const result = await chatMutation.mutateAsync({
        messageHistory: nextMessages,
      });

      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: result.assistantMessage,
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content:
            "There was a problem talking to the AI. Please try again in a moment.",
        },
      ]);
    } finally {
      setIsSending(false);
    }
  };

  const handleCallSubmit = async () => {
    if (!callTranscript.trim() || isCalling) {
      return;
    }

    setIsCalling(true);
    setCallResponse(null);

    try {
      const result = await callMutation.mutateAsync({
        transcript: callTranscript.trim(),
      });

      setCallResponse(result.assistantMessage);
    } catch {
      setCallResponse("There was a problem processing your call transcript. Please try again.");
    } finally {
      setIsCalling(false);
    }
  };

  const handleImportFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];

    if (!file || isImporting) {
      return;
    }

    setIsImporting(true);
    setImportStatus(null);

    try {
      const text = await file.text();
      const data = JSON.parse(text) as {
        interests?: string[];
        hobbies?: string[];
        tvShows?: string[];
        musicArtists?: string[];
        sportsTeams?: string[];
        citiesVisited?: string[];
      };

      const result = await importMutation.mutateAsync({
        interests: data.interests ?? [],
        hobbies: data.hobbies ?? [],
        tvShows: data.tvShows ?? [],
        musicArtists: data.musicArtists ?? [],
        sportsTeams: data.sportsTeams ?? [],
        citiesVisited: data.citiesVisited ?? [],
      });

      const counts = result.importedCounts;

      const parts = [
        counts.interests ? `${counts.interests} interests` : null,
        counts.hobbies ? `${counts.hobbies} hobbies` : null,
        counts.tvShows ? `${counts.tvShows} shows` : null,
        counts.musicArtists ? `${counts.musicArtists} artists` : null,
        counts.sportsTeams ? `${counts.sportsTeams} teams` : null,
        counts.citiesVisited ? `${counts.citiesVisited} cities` : null,
      ].filter(Boolean);

      setImportStatus(parts.length ? `Imported ${parts.join(", ")}.` : "File imported but no new items were added.");
    } catch {
      setImportStatus("There was a problem reading or importing that file. Please check the JSON format and try again.");
    } finally {
      setIsImporting(false);
      if (event.target) {
        event.target.value = "";
      }
    }
  };

  return (
    <div className="flex h-[calc(100dvh-12rem)] lg:h-[calc(100dvh-5rem)] flex-col gap-4 overflow-hidden">
      <div className="shrink-0 space-y-2">
        <h1 className="text-2xl font-semibold text-white">AI Setup</h1>
        <p className="text-sm text-gray-400">
          Help the AI understand you better to create meaningful connections.
        </p>
      </div>

      <div className="flex shrink-0 gap-2 rounded-full bg-white/5 p-1 text-sm text-gray-300">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={
              activeTab === tab.id
                ? "flex-1 cursor-pointer rounded-full bg-white text-xs font-medium text-black px-3 py-2"
                : "flex-1 cursor-pointer rounded-full px-3 py-2 text-xs font-medium text-gray-300"
            }
          >
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab === "chat" && (
        <div className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-2xl border border-white/10 bg-black/40">
          <div className="min-h-0 flex-1 space-y-4 overflow-y-auto p-4">
            {messages.map((message, index) => (
              <div
                key={index}
                className={
                  message.role === "assistant"
                    ? "flex justify-start"
                    : "flex justify-end"
                }
              >
                <div
                  className={
                    message.role === "assistant"
                      ? "max-w-[80%] rounded-2xl bg-white/10 px-4 py-3 text-sm text-white"
                      : "max-w-[80%] rounded-2xl bg-indigo-600 px-4 py-3 text-sm text-white"
                  }
                >
                  {message.content}
                </div>
              </div>
            ))}
            <div ref={messagesEndRef} />
          </div>

          <div className="shrink-0 border-t border-white/10 bg-black/60 p-3">
            <div className="flex items-center gap-2 rounded-full bg-white/10 px-3 py-2">
              <input
                value={input}
                onChange={(event) => setInput(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Enter") {
                    event.preventDefault();
                    handleSend();
                  }
                }}
                className="flex-1 bg-transparent text-sm text-white placeholder:text-gray-500 focus:outline-none"
                placeholder="Tell AI about yourself..."
              />
              <button
                type="button"
                onClick={handleSend}
                disabled={isSending}
                className="rounded-full bg-indigo-600 px-4 py-1.5 text-xs font-medium text-white disabled:opacity-60"
              >
                {isSending ? "Sending..." : "Send"}
              </button>
            </div>
          </div>
        </div>
      )}

      {activeTab === "call" && (
        <div className="flex min-h-0 flex-1 flex-col overflow-y-auto rounded-2xl border border-white/10 bg-black/40 p-6">
          <div className="mx-auto flex w-full max-w-md flex-1 flex-col gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-indigo-600 text-white">
              <span className="text-lg font-semibold">☎</span>
            </div>
            <div className="space-y-2">
              <h2 className="text-lg font-semibold text-white">Talk to the AI</h2>
              <p className="text-sm text-gray-400">
                Have a natural conversation about your interests, experiences, and what makes you unique.
              </p>
            </div>
            <textarea
              value={callTranscript}
              onChange={(event) => setCallTranscript(event.target.value)}
              rows={4}
              className="w-full rounded-xl border border-white/10 bg-black/40 px-3 py-2 text-sm text-white placeholder:text-gray-500 focus:outline-none"
              placeholder="Paste a summary or transcript of your conversation here..."
            />
            <button
              type="button"
              onClick={handleCallSubmit}
              disabled={isCalling}
              className="w-full rounded-full bg-indigo-600 px-4 py-2 text-sm font-medium text-white disabled:opacity-70"
            >
              {isCalling ? "Processing..." : "Update profile from call"}
            </button>
            {callResponse && (
              <div className="mt-2 rounded-xl border border-white/10 bg-white/5 p-3 text-sm text-gray-200">
                {callResponse}
              </div>
            )}
            <p className="text-xs text-gray-500">
              Average call duration: 5–10 minutes
            </p>
          </div>
        </div>
      )}

      {activeTab === "import" && (
        <div className="flex min-h-0 flex-1 flex-col overflow-y-auto rounded-2xl border border-dashed border-white/20 bg-black/40 p-6">
          <div className="mx-auto flex w-full max-w-sm flex-1 flex-col items-center justify-center gap-3 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-white/10 text-white">
              <span className="text-lg">⬆</span>
            </div>
            <h2 className="text-lg font-semibold text-white">Import Content</h2>
            <p className="text-sm text-gray-400">
              Upload a JSON file with your interests, hobbies, and favorites to speed up setup.
            </p>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="mt-2 w-full rounded-full bg-white px-4 py-2 text-sm font-medium text-black"
              disabled={isImporting}
            >
              {isImporting ? "Importing..." : "Click to upload"}
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept=".json,application/json"
              className="hidden"
              onChange={handleImportFileChange}
            />
            {importStatus && (
              <p className="mt-2 text-xs text-gray-300">
                {importStatus}
              </p>
            )}
          </div>
        </div>
      )}

      {activeTab === "connect" && (
        <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto rounded-2xl border border-white/10 bg-black/40 p-4">
          <div className="space-y-1">
            <h2 className="text-lg font-semibold text-white">Connected Platforms</h2>
            <p className="text-sm text-gray-400">
              Connect your favorite apps so Orbit can learn from what you already love.
            </p>
          </div>

          <div className="space-y-3">
            <ConnectRow name="Spotify" description="Share your top artists and genres." status="connect" />
            <ConnectRow name="Letterboxd" description="Share your favorite movies and shows." status="connected" />
            <ConnectRow name="Strava" description="Share your activities and sports interests." status="connect" />
          </div>
        </div>
      )}
    </div>
  );
}

type ConnectRowProps = {
  name: string;
  description: string;
  status: "connect" | "connected";
};

function ConnectRow({ name, description, status }: ConnectRowProps) {
  return (
    <div className="flex items-center justify-between rounded-xl border border-white/10 bg-white/5 px-4 py-3">
      <div className="space-y-1">
        <p className="text-sm font-medium text-white">{name}</p>
        <p className="text-xs text-gray-400">{description}</p>
      </div>
      <button
        type="button"
        className={
          status === "connected"
            ? "rounded-full bg-emerald-600 px-3 py-1 text-xs font-medium text-white"
            : "rounded-full bg-indigo-600 px-3 py-1 text-xs font-medium text-white"
        }
      >
        {status === "connected" ? "Connected" : "Connect"}
      </button>
    </div>
  );
}

