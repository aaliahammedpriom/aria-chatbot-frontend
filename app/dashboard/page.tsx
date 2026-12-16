"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  Activity,
  AlertCircle,
  ArrowUpRight,
  Bot,
  Calendar,
  MessageSquare,
  RefreshCw,
  User,
} from "lucide-react";
import { AriaLogo } from "@/components/AriaLogo";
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
      <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
        <div className="animate-pulse space-y-6">
          <div className="h-20 rounded-2xl bg-white/5" />
          <div className="grid gap-4 sm:grid-cols-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-24 rounded-2xl bg-white/5" />
            ))}
          </div>
          <div className="h-56 rounded-2xl bg-white/5" />
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="mx-auto flex min-h-[65vh] max-w-md flex-col items-center justify-center px-4 text-center">
        <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-red-500/15 text-red-400">
          <AlertCircle className="h-6 w-6" />
        </div>
        <h1 className="text-lg font-semibold text-white">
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

  const statIcons = [MessageSquare, Bot, Calendar];

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      {/* Top Welcome Card */}
      <div className="flex flex-col justify-between gap-5 rounded-3xl border border-white/10 bg-gradient-to-br from-[#171717] to-[#262626] p-6 sm:flex-row sm:items-center sm:p-8">
        <div className="flex items-center gap-4">
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-emerald-500/15 text-emerald-400 ring-1 ring-emerald-500/30">
            <User className="h-7 w-7" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="text-2xl font-semibold tracking-tight text-white">
                {data.user.displayName}
              </h1>
              <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 text-xs font-medium text-emerald-400">
                {data.user.role}
              </span>
            </div>
            <p className="mt-1 text-sm text-zinc-400">
              @{data.user.username} · {data.user.email}
            </p>
          </div>
        </div>

        <Link
          href="/chat"
          className="inline-flex items-center justify-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-semibold text-zinc-900 shadow-sm transition-colors hover:bg-zinc-200"
        >
          <AriaLogo className="h-4 w-4 text-zinc-900" />
          Open Aria Chat
          <ArrowUpRight className="h-4 w-4" />
        </Link>
      </div>

      {/* Stats Cards */}
      <section aria-label="User statistics" className="mt-6">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          {data.stats.map((stat, idx) => {
            const Icon = statIcons[idx % statIcons.length];
            return (
              <div
                key={stat.label}
                className="flex items-center justify-between rounded-2xl border border-white/10 bg-[#171717] p-6 transition-colors hover:border-white/20"
              >
                <div>
                  <p className="text-xs font-medium uppercase tracking-wider text-zinc-400">
                    {stat.label}
                  </p>
                  <p className="mt-2 text-3xl font-semibold text-white">
                    {stat.value}
                  </p>
                </div>
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/5 text-emerald-400">
                  <Icon className="h-5 w-5" />
                </span>
              </div>
            );
          })}
        </div>
      </section>

      {/* Recent Activity */}
      <section aria-label="Recent activity" className="mt-6">
        <div className="rounded-2xl border border-white/10 bg-[#171717] p-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-sm font-semibold text-white">
              <Activity className="h-4 w-4 text-emerald-400" />
              <h2>Recent activity</h2>
            </div>
            <span className="text-xs text-zinc-500">
              {data.recentActivity.length} events
            </span>
          </div>
          <ul className="mt-4 divide-y divide-white/10">
            {data.recentActivity.map((item) => (
              <li
                key={item.id}
                className="flex flex-col justify-between gap-2 py-3.5 sm:flex-row sm:items-center"
              >
                <div className="flex items-center gap-3">
                  <span className="rounded-lg border border-white/10 bg-white/5 px-2.5 py-1 text-[11px] font-medium uppercase tracking-wide text-zinc-300">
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
