"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowUp,
  Check,
  ChevronDown,
  Copy,
  LayoutDashboard,
  Loader2,
  LogOut,
  RefreshCw,
  Sparkles,
  SquarePen,
  User,
} from "lucide-react";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { useAuth } from "@/context/AuthContext";
import { chatService } from "@/lib/api/chatService";
import { extractApiErrorMessage } from "@/lib/axios.config";
import { ChatMessage } from "@/lib/types/api";

const CHAT_CACHE_KEY = "az_chatbot_messages_cache";

const SUGGESTION_CHIPS = [
  "What can you help me with?",
  "Summarize my recent activity",
  "Give me 3 productivity tips",
  "Explain how APIs work simply",
];

function ChatContent() {
  const { logout } = useAuth();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [loadingHistory, setLoadingHistory] = useState(true);
  const [historyError, setHistoryError] = useState<string | null>(null);

  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState<string | null>(null);
  const [failedMessage, setFailedMessage] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages, sending, scrollToBottom]);

  const fetchHistory = useCallback(async () => {
    setLoadingHistory(true);
    setHistoryError(null);
    try {
      const data = await chatService.getMessages();
      setMessages(data);
      if (typeof window !== "undefined") {
        window.localStorage.setItem(CHAT_CACHE_KEY, JSON.stringify(data));
      }
    } catch (err) {
      setHistoryError(extractApiErrorMessage(err));
      if (typeof window !== "undefined") {
        const cached = window.localStorage.getItem(CHAT_CACHE_KEY);
        if (cached) {
          try {
            setMessages(JSON.parse(cached) as ChatMessage[]);
          } catch {
            // Ignore malformed cache
          }
        }
      }
    } finally {
      setLoadingHistory(false);
    }
  }, []);

  useEffect(() => {
    fetchHistory();
  }, [fetchHistory]);

  const handleNewChat = () => {
    setMessages([]);
    setSendError(null);
    setFailedMessage(null);
    inputRef.current?.focus();
  };

  const sendMessageText = useCallback(
    async (text: string, isRetry = false) => {
      const trimmed = text.trim();
      if (!trimmed || sending) return;

      setSendError(null);
      setFailedMessage(null);

      if (!isRetry) {
        const userMsg: ChatMessage = {
          id: `user-${Date.now()}`,
          role: "user",
          content: trimmed,
          timestamp: new Date().toISOString(),
        };
        setMessages((prev) => {
          const updated = [...prev, userMsg];
          if (typeof window !== "undefined") {
            window.localStorage.setItem(CHAT_CACHE_KEY, JSON.stringify(updated));
          }
          return updated;
        });
        setInput("");
      }

      setSending(true);
      try {
        const res = await chatService.sendMessage({ message: trimmed });
        const botMsg: ChatMessage = {
          id: `bot-${Date.now()}`,
          role: "bot",
          content: res.reply,
          timestamp: new Date().toISOString(),
        };
        setMessages((prev) => {
          const updated = [...prev, botMsg];
          if (typeof window !== "undefined") {
            window.localStorage.setItem(CHAT_CACHE_KEY, JSON.stringify(updated));
          }
          return updated;
        });
      } catch (err) {
        setSendError(extractApiErrorMessage(err));
        setFailedMessage(trimmed);
      } finally {
        setSending(false);
        inputRef.current?.focus();
      }
    },
    [sending]
  );

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    sendMessageText(input);
  };

  const handleCopy = async (id: string, text: string) => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1500);
    }
  };

  return (
    <div className="flex h-screen bg-[#212121] text-zinc-100">
      {/* ChatGPT Left Sidebar */}
      <aside className="hidden w-[260px] shrink-0 flex-col justify-between bg-[#171717] p-3 md:flex">
        <div>
          <div className="flex items-center justify-between">
            <Link
              href="/"
              className="flex items-center gap-2 rounded-lg px-2 py-1.5 text-sm font-semibold text-white hover:bg-white/5"
            >
              <Sparkles className="h-4 w-4 text-emerald-400" />
              Aria
            </Link>
            <button
              type="button"
              onClick={handleNewChat}
              title="New chat"
              aria-label="New chat"
              className="rounded-lg p-2 text-zinc-400 transition-colors hover:bg-white/10 hover:text-white"
            >
              <SquarePen className="h-4 w-4" />
            </button>
          </div>

          <div className="mt-5">
            <p className="px-2.5 text-[11px] font-medium text-zinc-500">
              Today
            </p>
            <button
              type="button"
              onClick={fetchHistory}
              className="mt-1.5 flex w-full items-center justify-between rounded-lg bg-[#212121] px-3 py-2 text-left text-sm text-zinc-100"
            >
              <span className="truncate">Aria Assistant</span>
              <RefreshCw
                className={`h-3.5 w-3.5 shrink-0 text-zinc-400 ${
                  loadingHistory ? "animate-spin" : ""
                }`}
              />
            </button>
          </div>
        </div>

        <div className="space-y-1 border-t border-white/10 pt-3">
          <Link
            href="/dashboard"
            className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-zinc-300 transition-colors hover:bg-white/5 hover:text-white"
          >
            <LayoutDashboard className="h-4 w-4 text-zinc-400" />
            Dashboard
          </Link>
          <button
            type="button"
            onClick={logout}
            className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm text-zinc-300 transition-colors hover:bg-white/5 hover:text-white"
          >
            <LogOut className="h-4 w-4 text-zinc-400" />
            Log out
          </button>
        </div>
      </aside>

      {/* Main Chat Column */}
      <div className="flex flex-1 flex-col overflow-hidden">
        {/* ChatGPT Top Header */}
        <header className="flex h-14 shrink-0 items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-base font-semibold text-zinc-200 hover:bg-white/5">
            <span>Aria 4o</span>
            <ChevronDown className="h-4 w-4 text-zinc-400" />
          </div>

          <div className="flex items-center gap-2">
            <Link
              href="/dashboard"
              className="rounded-lg px-3 py-1.5 text-xs font-medium text-zinc-300 hover:bg-white/10 md:hidden"
            >
              Dashboard
            </Link>
            <button
              type="button"
              onClick={logout}
              className="rounded-lg px-3 py-1.5 text-xs font-medium text-zinc-300 hover:bg-white/10 md:hidden"
            >
              Log out
            </button>
            <span
              title="Candidate"
              className="flex h-8 w-8 items-center justify-center rounded-full bg-indigo-600 text-xs font-semibold text-white"
            >
              <User className="h-4 w-4" />
            </span>
          </div>
        </header>

        {/* Messages Stream */}
        <div
          aria-live="polite"
          className="flex-1 overflow-y-auto px-4 py-4 sm:px-6"
        >
          <div className="mx-auto flex h-full max-w-3xl flex-col">
            {loadingHistory ? (
              <div className="flex flex-1 items-center justify-center">
                <div className="flex items-center gap-2.5 text-sm text-zinc-400">
                  <Loader2 className="h-5 w-5 animate-spin text-emerald-400" />
                  Loading conversation...
                </div>
              </div>
            ) : historyError && messages.length === 0 ? (
              <div className="flex flex-1 flex-col items-center justify-center text-center">
                <AlertCircle className="h-8 w-8 text-red-400" />
                <p className="mt-2 text-sm font-medium text-zinc-200">
                  {historyError}
                </p>
                <button
                  type="button"
                  onClick={fetchHistory}
                  className="mt-4 inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-xs font-semibold text-zinc-900 hover:bg-zinc-200"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  Retry
                </button>
              </div>
            ) : messages.length === 0 ? (
              <div className="flex flex-1 flex-col items-center justify-center gap-6">
                <h1 className="text-2xl font-semibold text-white sm:text-3xl">
                  What can I help with?
                </h1>
                <div className="flex flex-wrap justify-center gap-2">
                  {SUGGESTION_CHIPS.map((chip) => (
                    <button
                      key={chip}
                      type="button"
                      onClick={() => sendMessageText(chip)}
                      className="rounded-full border border-white/10 bg-[#2f2f2f]/60 px-4 py-2 text-xs text-zinc-300 transition-colors hover:bg-[#2f2f2f] hover:text-white"
                    >
                      {chip}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div className="space-y-6 pb-4">
                {messages.map((msg) => {
                  const isUser = msg.role === "user";
                  if (isUser) {
                    return (
                      <div key={msg.id} className="flex justify-end">
                        <div className="max-w-[85%] rounded-3xl bg-[#2f2f2f] px-5 py-3 text-[15px] leading-relaxed text-zinc-100 sm:max-w-[75%]">
                          <p className="whitespace-pre-wrap">{msg.content}</p>
                        </div>
                      </div>
                    );
                  }

                  return (
                    <div key={msg.id} className="flex items-start gap-4">
                      <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-white/10 bg-[#212121] text-emerald-400">
                        <Sparkles className="h-4 w-4" />
                      </span>
                      <div className="min-w-0 flex-1 space-y-1.5 text-[15px] leading-relaxed text-zinc-100">
                        <p className="whitespace-pre-wrap">{msg.content}</p>
                        <div className="flex items-center gap-3 text-[11px] text-zinc-500">
                          <time dateTime={msg.timestamp}>
                            {new Date(msg.timestamp).toLocaleTimeString([], {
                              hour: "2-digit",
                              minute: "2-digit",
                            })}
                          </time>
                          <button
                            type="button"
                            onClick={() => handleCopy(msg.id, msg.content)}
                            aria-label="Copy message"
                            className="inline-flex items-center gap-1 text-zinc-500 transition-colors hover:text-zinc-300"
                          >
                            {copiedId === msg.id ? (
                              <Check className="h-3.5 w-3.5 text-emerald-400" />
                            ) : (
                              <Copy className="h-3.5 w-3.5" />
                            )}
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}

                {sending && (
                  <div className="flex items-start gap-4">
                    <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-white/10 bg-[#212121] text-emerald-400">
                      <Sparkles className="h-4 w-4" />
                    </span>
                    <div
                      className="flex items-center gap-1.5 pt-2.5"
                      aria-label="Aria is typing"
                    >
                      <span className="h-2 w-2 animate-bounce rounded-full bg-zinc-400 [animation-delay:-0.3s]" />
                      <span className="h-2 w-2 animate-bounce rounded-full bg-zinc-400 [animation-delay:-0.15s]" />
                      <span className="h-2 w-2 animate-bounce rounded-full bg-zinc-400" />
                    </div>
                  </div>
                )}

                {sendError && (
                  <div
                    role="alert"
                    className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300"
                  >
                    <div className="flex items-center gap-2">
                      <AlertCircle className="h-4 w-4 shrink-0 text-red-400" />
                      <span>{sendError}</span>
                    </div>
                    {failedMessage && (
                      <button
                        type="button"
                        onClick={() => sendMessageText(failedMessage, true)}
                        className="inline-flex items-center gap-1.5 rounded-full bg-red-500 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-red-600"
                      >
                        <RefreshCw className="h-3.5 w-3.5" />
                        Retry
                      </button>
                    )}
                  </div>
                )}

                <div ref={messagesEndRef} />
              </div>
            )}
          </div>
        </div>

        {/* ChatGPT Bottom Prompt Box */}
        <div className="px-4 pb-5 pt-2 sm:px-6">
          <form
            onSubmit={handleSubmit}
            className="mx-auto flex max-w-3xl items-center gap-2 rounded-3xl bg-[#303030] px-4 py-2.5 shadow-lg"
          >
            <label htmlFor="chat-input" className="sr-only">
              Message Aria
            </label>
            <input
              ref={inputRef}
              id="chat-input"
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Message Aria"
              disabled={sending || loadingHistory}
              className="flex-1 bg-transparent py-1.5 text-[15px] text-white placeholder:text-zinc-400 focus:outline-none disabled:opacity-50"
            />
            <button
              type="submit"
              disabled={sending || loadingHistory || !input.trim()}
              aria-label="Send message"
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white text-zinc-900 transition-colors hover:bg-zinc-200 disabled:cursor-not-allowed disabled:bg-zinc-600 disabled:text-zinc-400"
            >
              <ArrowUp className="h-4 w-4" />
            </button>
          </form>
          <p className="mt-2 text-center text-[11px] text-zinc-500">
            Aria can make mistakes. Check important info.
          </p>
        </div>
      </div>
    </div>
  );
}

export default function ChatPage() {
  return (
    <ProtectedRoute>
      <ChatContent />
    </ProtectedRoute>
  );
}
