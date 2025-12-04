"use client";

import { useState, useRef, useEffect } from "react";
import { api } from "~/trpc/react";
import { ChatMessage } from "./chat-message";
import { PhoneIcon, MicrophoneIcon } from "@heroicons/react/24/outline";
import { cn } from "~/lib/utils";

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  audioSrc?: string | null;
}

export function CallSection() {
  const [callActive, setCallActive] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [interimTranscript, setInterimTranscript] = useState("");

  const recognitionRef = useRef<SpeechRecognition | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const sendMessageRef = useRef<
    ReturnType<typeof api.aiSetup.sendMessage.useMutation> | null
  >(null);
  const isSpeakingRef = useRef(false);
  const lastTranscriptRef = useRef<string>("");
  const callActiveRef = useRef(false);
  const isProcessingRef = useRef(false);

  const sendMessage = api.aiSetup.sendMessage.useMutation({
    onSuccess: (data) => {
      setIsProcessing(false);
      isProcessingRef.current = false;

      setMessages((prev) => [
        ...prev,
        {
          id: `ai-${Date.now()}`,
          role: "assistant",
          content: data.reply,
          audioSrc: data.audioSrc ?? null,
        },
      ]);

      if (data.audioSrc) {
        playAudio(data.audioSrc);
      } else {
        resumeListening();
      }
    },
    onError: (error) => {
      setError(error.message || "Failed to process message");
      setIsProcessing(false);
      isProcessingRef.current = false;
      resumeListening();
    },
  });

  sendMessageRef.current = sendMessage;

  useEffect(() => {
    if (typeof window === "undefined") return;

    const SpeechRecognition =
      (window as any).SpeechRecognition ||
      (window as any).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setError(
        "Voice calling is not supported in this browser. Please use the Chat tab instead."
      );
      return;
    }

    const recognition = new SpeechRecognition() as SpeechRecognition;
    recognition.lang = "en-US";
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.maxAlternatives = 1;

    recognition.onstart = () => {
      setIsListening(true);
      setInterimTranscript("");
    };

    recognition.onresult = (event: SpeechRecognitionEvent) => {
      let interim = "";
      let final = "";

      for (let i = event.resultIndex; i < event.results.length; i++) {
        const transcript = event.results[i]?.[0]?.transcript;
        if (!transcript) continue;

        if (event.results[i]?.isFinal) {
          final += transcript + " ";
        } else {
          interim += transcript + " ";
        }
      }

      if (interim) {
        setInterimTranscript(interim.trim());
      }

      if (final.trim() && final.trim() !== lastTranscriptRef.current) {
        const finalTranscript = final.trim();
        lastTranscriptRef.current = finalTranscript;
        setInterimTranscript("");

        try {
          recognition.stop();
        } catch (err) {
          // Ignore
        }

        setMessages((prev) => [
          ...prev,
          {
            id: `user-${Date.now()}`,
            role: "user",
            content: finalTranscript,
          },
        ]);

        setIsProcessing(true);
        isProcessingRef.current = true;
        if (sendMessageRef.current) {
          sendMessageRef.current.mutate({ message: finalTranscript });
        }
      }
    };

    recognition.onerror = (event: SpeechRecognitionErrorEvent) => {
      if (event.error === "no-speech" || event.error === "aborted") {
        return;
      }

      if (event.error === "not-allowed") {
        setError("Microphone access denied. Please enable microphone permissions.");
        setCallActive(false);
      } else if (event.error === "network") {
        setTimeout(() => {
          if (callActiveRef.current && !isSpeakingRef.current && !isProcessingRef.current) {
            startListening();
          }
        }, 1000);
      }
    };

    recognition.onend = () => {
      setIsListening(false);

      if (callActiveRef.current && !isSpeakingRef.current && !isProcessingRef.current) {
        setTimeout(() => {
          if (callActiveRef.current && !isSpeakingRef.current && !isProcessingRef.current) {
            startListening();
          }
        }, 500);
      }
    };

    recognitionRef.current = recognition;

    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.abort();
      }
      if (audioRef.current) {
        audioRef.current.pause();
      }
    };
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  function startListening() {
    if (!recognitionRef.current || isSpeakingRef.current || isProcessingRef.current) {
      return;
    }

    try {
      recognitionRef.current.start();
    } catch (err: any) {
      // Ignore
    }
  }

  function resumeListening() {
    if (callActiveRef.current && !isSpeakingRef.current && !isProcessingRef.current) {
      setTimeout(() => {
        startListening();
      }, 500);
    }
  }

  function playAudio(audioSrc: string) {
    isSpeakingRef.current = true;

    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current = null;
    }

    try {
      const audio = new Audio(audioSrc);
      audioRef.current = audio;

      audio.onended = () => {
        audioRef.current = null;
        isSpeakingRef.current = false;
        resumeListening();
      };

      audio.onerror = () => {
        setError("Audio playback failed");
        audioRef.current = null;
        isSpeakingRef.current = false;
        resumeListening();
      };

      audio.play().catch(() => {
        setError("Audio playback blocked. Click the speaker icon to play.");
        isSpeakingRef.current = false;
        resumeListening();
      });
    } catch (err) {
      setError("Failed to create audio player");
      isSpeakingRef.current = false;
      resumeListening();
    }
  }

  function startCall() {
    setCallActive(true);
    callActiveRef.current = true;
    setMessages([]);
    setError(null);
    lastTranscriptRef.current = "";
    setInterimTranscript("");
    isProcessingRef.current = false;
    setTimeout(() => {
      startListening();
    }, 500);
  }

  function endCall() {
    setCallActive(false);
    callActiveRef.current = false;
    setIsListening(false);
    setIsProcessing(false);
    isProcessingRef.current = false;
    setInterimTranscript("");
    isSpeakingRef.current = false;

    if (recognitionRef.current) {
      try {
        recognitionRef.current.abort();
      } catch (err) {
        // Ignore
      }
    }

    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current = null;
    }
  }

  if (!callActive) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center">
        <div className="flex flex-col items-center gap-6 text-center">
          <div className="flex h-24 w-24 items-center justify-center rounded-full border-2 border-blue-400/30 bg-blue-900/20">
            <PhoneIcon className="h-12 w-12 text-blue-400" />
          </div>
          <div className="space-y-3">
            <h2 className="text-2xl font-bold text-white">Talk to the AI</h2>
            <p className="max-w-md text-sm italic text-white">
              Have a natural conversation about your interests, experiences,
              and what makes you unique.
            </p>
          </div>
          <button
            onClick={startCall}
            className="rounded-lg bg-blue-500 px-8 py-3 text-sm font-medium text-white transition-colors hover:bg-blue-600"
          >
            Start voice call
          </button>
          <p className="text-sm text-white">Average call duration: 5-10 minutes</p>
        </div>
        <div className="absolute bottom-0 left-0 right-0 h-px bg-gray-700" />
      </div>
    );
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="flex-1 space-y-4 overflow-y-auto pb-4">
        {messages.length === 0 && (
          <div className="flex justify-center py-8">
            <p className="text-sm text-gray-400">
              {isListening ? "Listening..." : "Starting voice recognition..."}
            </p>
          </div>
        )}
        {interimTranscript && (
          <div className="flex justify-end">
            <div className="max-w-[80%] rounded-2xl bg-white/5 px-4 py-3 text-sm italic text-gray-400">
              {interimTranscript}...
            </div>
          </div>
        )}
        {messages.map((message) => (
          <div key={message.id} className="space-y-2">
            <ChatMessage
              content={message.content}
              isUser={message.role === "user"}
            />
            {message.role === "assistant" && (
              <div className="ml-2 flex items-center gap-2">
                {message.audioSrc ? (
                  <button
                    onClick={() => playAudio(message.audioSrc!)}
                    className="flex items-center gap-2 rounded-lg bg-white/5 px-3 py-1.5 text-xs text-gray-400 transition-colors hover:bg-white/10 hover:text-white"
                  >
                    <svg
                      className="h-4 w-4"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z"
                      />
                    </svg>
                    🔊 Play audio
                  </button>
                ) : (
                  <span className="text-xs text-gray-500">
                    (No audio available)
                  </span>
                )}
              </div>
            )}
          </div>
        ))}
        {isProcessing && (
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
        {error && (
          <div className="rounded-lg bg-red-500/10 px-4 py-3 text-sm text-red-400">
            {error}
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      <div className="shrink-0 space-y-3 border-t border-white/10 pt-4">
        <div className="flex items-center justify-center gap-4">
          <button
            onClick={endCall}
            className="rounded-lg bg-red-500/20 px-4 py-2 text-sm font-medium text-red-400 transition-colors hover:bg-red-500/30"
          >
            End call
          </button>

          <div
            className={cn(
              "flex h-16 w-16 items-center justify-center rounded-full transition-all",
              isListening
                ? "bg-green-500 text-white animate-pulse"
                : isProcessing
                ? "bg-yellow-500 text-white"
                : "bg-blue-500 text-white"
            )}
          >
            <MicrophoneIcon className="h-6 w-6" />
          </div>
        </div>
        <p className="text-center text-xs text-gray-500">
          {isListening
            ? "🎤 Listening... Speak naturally"
            : isProcessing
            ? "⏳ Processing your message..."
            : "🔴 Call active"}
        </p>
      </div>
    </div>
  );
}

