"use client";

import { useState, useRef, useEffect } from "react";
import { api } from "~/trpc/react";
import { ChatMessage } from "./chat-message";
import { PhoneIcon, MicrophoneIcon, SpeakerWaveIcon } from "@heroicons/react/24/outline";
import { cn } from "~/lib/utils";
import { Button } from "~/app/_components/ui/button";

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
            <p className="max-w-md text-sm text-gray-400">
              Have a natural conversation about your interests, experiences,
              and what makes you unique.
            </p>
          </div>
          <Button
            onClick={startCall}
            className="rounded-lg border border-white/20 bg-white px-8 py-3 text-sm font-medium text-black hover:bg-gray-100"
          >
            Start voice call
          </Button>
          <p className="text-sm text-gray-500">Average call duration: 5-10 minutes</p>
        </div>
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
                  <Button
                    onClick={() => playAudio(message.audioSrc!)}
                    variant="ghost"
                    size="sm"
                    className="flex items-center gap-2 rounded-lg bg-white/5 px-3 py-1.5 text-xs text-gray-400 hover:bg-white/10 hover:text-white"
                  >
                    <SpeakerWaveIcon className="h-4 w-4" />
                    Play audio
                  </Button>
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
          <div className="rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-300">
            {error}
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      <div className="shrink-0 space-y-3 border-t border-white/10 pt-4">
        <div className="flex items-center justify-center gap-4">
          <Button
            onClick={endCall}
            variant="destructive"
            className="rounded-lg border border-red-500/20 bg-red-500/20 px-4 py-2 text-sm font-medium text-red-400 hover:bg-red-500/30"
          >
            End call
          </Button>

          <div
            className={cn(
              "flex h-16 w-16 cursor-pointer items-center justify-center rounded-full transition-all",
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
            ? "Listening... Speak naturally"
            : isProcessing
            ? "Processing your message..."
            : "Call active"}
        </p>
      </div>
    </div>
  );
}

