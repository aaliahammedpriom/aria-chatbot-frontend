"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowUp,
  LayoutDashboard,
  Loader2,
  MessageSquare,
  RefreshCw,
  Sparkles,
} from "lucide-react";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { chatService } from "@/lib/api/chatService";
import { extractApiErrorMessage } from "@/lib/axios.config";
import { ChatMessage } from "@/lib/types/api";

const CHAT_CACHE_KEY = "az_chatbot_messages_cache";

function ChatContent() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [loadingHistory, setLoadingHistory] = useState(true);
  const [historyError, setHistoryError] = useState<string | null>(null);

  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState<string | null>(null);
  const [failedMessage, setFailedMessage] = useState<string | null>(null);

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

  return (
    <div className="flex h-[calc(100vh-3.5rem)] bg-[#212121]">
      {/* ChatGPT-style Left Sidebar */}
      <aside className="hidden w-64 shrink-0 flex-col justify-between border-r border-white/10 bg-[#171717] p-3 md:flex">
        <div className="space-y-1">
          <div className="flex items-center justify-between rounded-lg bg-white/10 px-3 py-2 text-sm font-medium text-white">
            <span className="flex items-center gap-2">
              <MessageSquare className="h-4 w-4 text-emerald-400" />
              Aria Assistant
            </span>
          </div>
          <Link
            href="/dashboard"
            className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-zinc-400 transition-colors hover:bg-white/5 hover:text-zinc-100"
          >
            <LayoutDashboard className="h-4 w-4" />
            Dashboard
          </Link>
        </div>

        <button
          type="button"
          onClick={fetchHistory}
          disabled={loadingHistory}
          aria-label="Refresh chat history"
          className="flex w-full items-center justify-center gap-2 rounded-lg border border-white/10 px-3 py-2 text-xs font-medium text-zinc-300 transition-colors hover:bg-white/5 disabled:opacity-50"
        >
          <RefreshCw
            className={`h-3.5 w-3.5 ${loadingHistory ? "animate-spin" : ""}`}
          />
          Refresh History
        </button>
      </aside>

      {/* Main Chat Column */}
      <div className="flex flex-1 flex-col overflow-hidden">
        {/* Mobile Sub-header */}
        <div className="flex items-center justify-between border-b border-white/10 px-4 py-2.5 md:hidden">
          <div className="flex items-center gap-2 text-sm font-medium text-white">
            <Sparkles className="h-4 w-4 text-emerald-400" />
            Aria Assistant
          </div>
          <button
            type="button"
            onClick={fetchHistory}
            disabled={loadingHistory}
            aria-label="Refresh chat history"
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 px-2.5 py-1 text-xs text-zinc-300 hover:bg-white/5 disabled:opacity-50"
          >
            <RefreshCw
              className={`h-3 w-3 ${loadingHistory ? "animate-spin" : ""}`}
            />
            Refresh
          </button>
        </div>

        {/* Messages Stream */}
        <div
          aria-live="polite"
          className="flex-1 overflow-y-auto px-4 py-6 sm:px-6"
        >
          <div className="mx-auto max-w-3xl space-y-6">
            {loadingHistory ? (
              <div className="flex min-h-[40vh] items-center justify-center">
                <div className="flex items-center gap-2.5 text-sm text-zinc-400">
                  <Loader2 className="h-5 w-5 animate-spin text-emerald-400" />
                  Loading conversation...
                </div>
              </div>
            ) : historyError && messages.length === 0 ? (
              <div className="flex min-h-[40vh] flex-col items-center justify-center text-center">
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
            ) : (
              <>
                {messages.map((msg) => {
                  const isUser = msg.role === "user";
                  if (isUser) {
                    return (
                      <div key={msg.id} className="flex justify-end">
                        <div className="max-w-[85%] rounded-3xl bg-[#2f2f2f] px-5 py-3 text-sm leading-relaxed text-zinc-100 sm:max-w-[75%]">
                          <p className="whitespace-pre-wrap">{msg.content}</p>
                        </div>
                      </div>
                    );
                  }

                  return (
                    <div key={msg.id} className="flex items-start gap-4">
                      <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-400 ring-1 ring-emerald-500/30">
                        <Sparkles className="h-4 w-4" />
                      </span>
                      <div className="min-w-0 flex-1 space-y-1 text-sm leading-relaxed text-zinc-100">
                        <p className="whitespace-pre-wrap">{msg.content}</p>
                        <time
                          dateTime={msg.timestamp}
                          className="block text-[11px] text-zinc-500"
                        >
                          {new Date(msg.timestamp).toLocaleTimeString([], {
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </time>
                      </div>
                    </div>
                  );
                })}

                {sending && (
                  <div className="flex items-start gap-4">
                    <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-400 ring-1 ring-emerald-500/30">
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
              </>
            )}
          </div>
        </div>

        {/* Floating ChatGPT-style Input Bar */}
        <div className="px-4 pb-5 pt-2 sm:px-6">
          <form
            onSubmit={handleSubmit}
            className="mx-auto flex max-w-3xl items-center gap-2 rounded-3xl border border-white/10 bg-[#2f2f2f] px-4 py-2 shadow-lg focus-within:border-white/25"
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
              placeholder="Message Aria..."
              disabled={sending || loadingHistory}
              className="flex-1 bg-transparent py-2 text-sm text-white placeholder:text-zinc-400 focus:outline-none disabled:opacity-50"
            />
            <button
              type="submit"
              disabled={sending || loadingHistory || !input.trim()}
              aria-label="Send message"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white text-zinc-900 transition-colors hover:bg-zinc-200 disabled:cursor-not-allowed disabled:bg-zinc-600 disabled:text-zinc-400"
            >
              <ArrowUp className="h-4 w-4" />
            </button>
          </form>
          <p className="mt-2 text-center text-[11px] text-zinc-500">
            Aria can make mistakes. Replies take 1–3 seconds.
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
