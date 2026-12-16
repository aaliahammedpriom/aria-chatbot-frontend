"use client";

import React from "react";
import { Bot, RefreshCw } from "lucide-react";
import { ProtectedRoute } from "@/components/ProtectedRoute";

function ChatContent() {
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
            aria-label="Refresh chat history"
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Refresh
          </button>
        </div>

        {/* Messages Area Placeholder */}
        <div className="flex-1 overflow-y-auto bg-slate-50/60 p-4 sm:p-6" />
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

