"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { AlertCircle, Bot, Loader2, RefreshCw, Send, User } from "lucide-react";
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
    <div className="mx-auto flex h-[calc(100vh-4rem)] max-w-4xl flex-col px-4 py-4 sm:px-6 sm:py-6">
      <div className="flex flex-1 flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        {/* Chat Header */}
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3.5">
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 text-white">
              <Bot className="h-5 w-5" />
            </span>
            <div>
              <h1 className="text-base font-bold text-slate-900">
                Aria Assistant
              </h1>
              <p className="text-xs text-slate-500">
                Ask anything · Replies take 1–3s
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={fetchHistory}
            disabled={loadingHistory}
            aria-label="Refresh chat history"
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50 disabled:opacity-50"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${loadingHistory ? "animate-spin" : ""}`}
            />
            Refresh
          </button>
        </div>

        {/* Messages Area */}
        <div
          aria-live="polite"
          className="flex-1 space-y-4 overflow-y-auto bg-slate-50/60 p-4 sm:p-6"
        >
          {loadingHistory ? (
            <div className="flex h-full items-center justify-center">
              <div className="flex items-center gap-2.5 text-sm text-slate-500">
                <Loader2 className="h-5 w-5 animate-spin text-indigo-600" />
                Loading conversation...
              </div>
            </div>
          ) : historyError && messages.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <AlertCircle className="h-8 w-8 text-red-500" />
              <p className="mt-2 text-sm font-medium text-slate-800">
                {historyError}
              </p>
              <button
                type="button"
                onClick={fetchHistory}
                className="mt-4 inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                Retry
              </button>
            </div>
          ) : (
            <>
              {messages.map((msg) => {
                const isUser = msg.role === "user";
                return (
                  <div
                    key={msg.id}
                    className={`flex items-end gap-2.5 ${
                      isUser ? "justify-end" : "justify-start"
                    }`}
                  >
                    {!isUser && (
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-indigo-100 text-indigo-700">
                        <Bot className="h-4 w-4" />
                      </span>
                    )}
                    <div
                      className={`max-w-[80%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed shadow-xs sm:max-w-[70%] ${
                        isUser
                          ? "rounded-br-sm bg-indigo-600 text-white"
                          : "rounded-bl-sm border border-slate-200 bg-white text-slate-800"
                      }`}
                    >
                      <p className="whitespace-pre-wrap">{msg.content}</p>
                      <time
                        dateTime={msg.timestamp}
                        className={`mt-1 block text-[11px] ${
                          isUser ? "text-indigo-200" : "text-slate-400"
                        }`}
                      >
                        {new Date(msg.timestamp).toLocaleTimeString([], {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </time>
                    </div>
                    {isUser && (
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-slate-200 text-slate-700">
                        <User className="h-4 w-4" />
                      </span>
                    )}
                  </div>
                );
              })}

              {sending && (
                <div className="flex items-end gap-2.5 justify-start">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-indigo-100 text-indigo-700">
                    <Bot className="h-4 w-4" />
                  </span>
                  <div className="rounded-2xl rounded-bl-sm border border-slate-200 bg-white px-4 py-3 shadow-xs">
                    <div
                      className="flex items-center gap-1.5"
                      aria-label="Aria is typing"
                    >
                      <span className="h-2 w-2 animate-bounce rounded-full bg-slate-400 [animation-delay:-0.3s]" />
                      <span className="h-2 w-2 animate-bounce rounded-full bg-slate-400 [animation-delay:-0.15s]" />
                      <span className="h-2 w-2 animate-bounce rounded-full bg-slate-400" />
                    </div>
                  </div>
                </div>
              )}

              {sendError && (
                <div
                  role="alert"
                  className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
                >
                  <div className="flex items-center gap-2">
                    <AlertCircle className="h-4 w-4 shrink-0 text-red-600" />
                    <span>{sendError}</span>
                  </div>
                  {failedMessage && (
                    <button
                      type="button"
                      onClick={() => sendMessageText(failedMessage, true)}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-red-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-red-700"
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

        {/* Input Form */}
        <form
          onSubmit={handleSubmit}
          className="flex items-center gap-2.5 border-t border-slate-200 bg-white p-3.5 sm:p-4"
        >
          <label htmlFor="chat-input" className="sr-only">
            Type your message
          </label>
          <input
            ref={inputRef}
            id="chat-input"
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Type your message..."
            disabled={sending || loadingHistory}
            className="flex-1 rounded-xl border border-slate-300 px-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 disabled:bg-slate-50"
          />
          <button
            type="submit"
            disabled={sending || loadingHistory || !input.trim()}
            aria-label="Send message"
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Send className="h-4 w-4" />
            <span className="hidden sm:inline">Send</span>
          </button>
        </form>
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
