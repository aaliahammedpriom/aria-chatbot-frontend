"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  Activity,
  AlertCircle,
  MessageSquare,
  RefreshCw,
  User,
} from "lucide-react";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { chatService } from "@/lib/api/chatService";
import { extractApiErrorMessage } from "@/lib/axios.config";
import { DashboardResponse } from "@/lib/types/api";

function DashboardContent() {
  const [data, setData] = useState<DashboardResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchDashboard = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await chatService.getDashboard();
      setData(res);
    } catch (err) {
      setError(extractApiErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDashboard();
  }, [fetchDashboard]);

  if (loading) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
        <div className="animate-pulse space-y-6">
          <div className="h-24 rounded-2xl bg-white/5" />
          <div className="grid gap-4 sm:grid-cols-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-28 rounded-2xl bg-white/5" />
            ))}
          </div>
          <div className="h-64 rounded-2xl bg-white/5" />
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="mx-auto flex min-h-[60vh] max-w-lg flex-col items-center justify-center px-4 text-center">
        <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-red-500/15 text-red-400">
          <AlertCircle className="h-6 w-6" />
        </div>
        <h1 className="text-xl font-semibold text-white">
          Failed to load dashboard
        </h1>
        <p className="mt-2 text-sm text-zinc-400">
          {error ?? "Unable to fetch dashboard data."}
        </p>
        <button
          type="button"
          onClick={fetchDashboard}
          className="mt-6 inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-medium text-zinc-900 hover:bg-zinc-200"
        >
          <RefreshCw className="h-4 w-4" />
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      {/* User Header */}
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-white/10 bg-[#2f2f2f]/50 p-6 sm:flex-row sm:items-center">
        <div className="flex items-center gap-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-400 ring-1 ring-emerald-500/30">
            <User className="h-6 w-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-semibold text-white">
                Welcome, {data.user.displayName}
              </h1>
              <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-xs font-medium text-emerald-400">
                {data.user.role}
              </span>
            </div>
            <p className="text-sm text-zinc-400">
              @{data.user.username} · {data.user.email}
            </p>
          </div>
        </div>

        <Link
          href="/chat"
          className="inline-flex items-center justify-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-zinc-900 transition-colors hover:bg-zinc-200"
        >
          <MessageSquare className="h-4 w-4" />
          Open Chat
        </Link>
      </div>

      {/* Stats */}
      <section aria-label="User statistics" className="mt-8">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          {data.stats.map((stat) => (
            <div
              key={stat.label}
              className="rounded-2xl border border-white/10 bg-[#2f2f2f]/40 p-6"
            >
              <p className="text-sm text-zinc-400">{stat.label}</p>
              <p className="mt-2 text-3xl font-semibold text-white">
                {stat.value}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Recent Activity */}
      <section aria-label="Recent activity" className="mt-8">
        <div className="rounded-2xl border border-white/10 bg-[#2f2f2f]/40 p-6">
          <div className="flex items-center gap-2">
            <Activity className="h-5 w-5 text-emerald-400" />
            <h2 className="text-lg font-semibold text-white">
              Recent Activity
            </h2>
          </div>
          <ul className="mt-4 divide-y divide-white/10">
            {data.recentActivity.map((item) => (
              <li
                key={item.id}
                className="flex flex-col justify-between gap-1 py-3.5 sm:flex-row sm:items-center"
              >
                <div className="flex items-center gap-3">
                  <span className="rounded-md bg-white/10 px-2 py-0.5 text-xs font-medium uppercase text-zinc-300">
                    {item.type}
                  </span>
                  <span className="text-sm text-zinc-200">
                    {item.description}
                  </span>
                </div>
                <time dateTime={item.timestamp} className="text-xs text-zinc-500">
                  {new Date(item.timestamp).toLocaleString()}
                </time>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  );
}

export default function DashboardPage() {
  return (
    <ProtectedRoute>
      <DashboardContent />
    </ProtectedRoute>
  );
}
