"use client";

import React, { useCallback, useEffect, useState } from "react";
import { AlertCircle, Bot, Loader2, RefreshCw } from "lucide-react";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { chatService } from "@/lib/api/chatService";
import { extractApiErrorMessage } from "@/lib/axios.config";
import { ChatMessage } from "@/lib/types/api";

const CHAT_CACHE_KEY = "az_chatbot_messages_cache";

function ChatContent() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [loadingHistory, setLoadingHistory] = useState(true);
  const [historyError, setHistoryError] = useState<string | null>(null);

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
            <p className="text-xs text-slate-500">
              Loaded {messages.length} messages.
            </p>
          )}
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
