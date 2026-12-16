"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowUpRight,
  Clock,
  Lock,
  Megaphone,
  RefreshCw,
  Smartphone,
  Sparkles,
  Zap,
} from "lucide-react";
import { chatService } from "@/lib/api/chatService";
import { extractApiErrorMessage } from "@/lib/axios.config";
import { PublicHomeResponse } from "@/lib/types/api";
import { useAuth } from "@/context/AuthContext";

function FeatureIcon({ name }: { name: string }) {
  switch (name) {
    case "bolt":
      return <Zap className="h-4 w-4 text-emerald-400" />;
    case "clock":
      return <Clock className="h-4 w-4 text-emerald-400" />;
    case "lock":
      return <Lock className="h-4 w-4 text-emerald-400" />;
    case "devices":
      return <Smartphone className="h-4 w-4 text-emerald-400" />;
    default:
      return <Sparkles className="h-4 w-4 text-emerald-400" />;
  }
}

export default function HomePage() {
  const { isAuthenticated } = useAuth();
  const [data, setData] = useState<PublicHomeResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchHome = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await chatService.getPublicHome();
      setData(res);
    } catch (err) {
      setError(extractApiErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchHome();
  }, [fetchHome]);

  if (loading) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-20 sm:px-6">
        <div className="animate-pulse space-y-10">
          <div className="mx-auto h-12 w-3/4 max-w-lg rounded-2xl bg-white/5" />
          <div className="mx-auto h-6 w-1/2 max-w-sm rounded-xl bg-white/5" />
          <div className="grid gap-4 sm:grid-cols-2">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-32 rounded-2xl bg-white/5" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="mx-auto flex min-h-[70vh] max-w-md flex-col items-center justify-center px-4 text-center">
        <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-red-500/15 text-red-400">
          <AlertCircle className="h-6 w-6" />
        </div>
        <h1 className="text-lg font-semibold text-white">
          Unable to load home content
        </h1>
        <p className="mt-2 text-sm text-zinc-400">
          {error ?? "Something went wrong while fetching data."}
        </p>
        <button
          type="button"
          onClick={fetchHome}
          className="mt-6 inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-medium text-zinc-900 transition-colors hover:bg-zinc-200"
        >
          <RefreshCw className="h-4 w-4" />
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-16 sm:px-6 sm:py-24">
      {/* Minimal OpenAI-style Hero */}
      <section className="text-center">
        <div className="mx-auto mb-6 flex h-12 w-12 items-center justify-center rounded-2xl border border-white/10 bg-[#171717] text-emerald-400 shadow-lg">
          <Sparkles className="h-6 w-6" />
        </div>
        <h1 className="text-4xl font-semibold tracking-tight text-white sm:text-5xl">
          {data.title}
        </h1>
        <p className="mx-auto mt-4 max-w-xl text-base leading-relaxed text-zinc-400">
          {data.tagline}
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          {isAuthenticated ? (
            <>
              <Link
                href="/chat"
                className="inline-flex items-center gap-1.5 rounded-full bg-white px-6 py-2.5 text-sm font-medium text-zinc-900 transition-colors hover:bg-zinc-200"
              >
                Start chatting
                <ArrowUpRight className="h-4 w-4" />
              </Link>
              <Link
                href="/dashboard"
                className="inline-flex items-center gap-1.5 rounded-full border border-white/15 px-6 py-2.5 text-sm font-medium text-zinc-200 transition-colors hover:bg-white/5"
              >
                Dashboard
              </Link>
            </>
          ) : (
            <Link
              href="/login"
              className="inline-flex items-center gap-1.5 rounded-full bg-white px-6 py-2.5 text-sm font-medium text-zinc-900 transition-colors hover:bg-zinc-200"
            >
              Log in to Aria
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          )}
        </div>
      </section>

      {/* Clean Stats Strip */}
      <section
        aria-label="Platform statistics"
        className="mt-16 grid grid-cols-1 divide-y divide-white/10 rounded-2xl border border-white/10 bg-[#171717] sm:grid-cols-3 sm:divide-x sm:divide-y-0"
      >
        {data.stats.map((stat) => (
          <div key={stat.label} className="px-6 py-5 text-center">
            <p className="text-2xl font-semibold text-white">{stat.value}</p>
            <p className="mt-1 text-xs font-medium uppercase tracking-wider text-zinc-500">
              {stat.label}
            </p>
          </div>
        ))}
      </section>

      {/* Capabilities Grid */}
      <section aria-label="Features" className="mt-12">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {data.features.map((feature) => (
            <div
              key={feature.id}
              className="flex items-start gap-4 rounded-2xl border border-white/10 bg-[#171717]/70 p-5 transition-colors hover:border-white/20 hover:bg-[#171717]"
            >
              <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/5">
                <FeatureIcon name={feature.icon} />
              </div>
              <div>
                <h2 className="text-sm font-semibold text-white">
                  {feature.title}
                </h2>
                <p className="mt-1 text-sm leading-relaxed text-zinc-400">
                  {feature.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Updates / Announcements */}
      <section aria-label="Announcements" className="mt-12">
        <div className="rounded-2xl border border-white/10 bg-[#171717]/70 p-6">
          <div className="flex items-center gap-2 text-sm font-semibold text-white">
            <Megaphone className="h-4 w-4 text-emerald-400" />
            <h2>Latest updates</h2>
          </div>
          <ul className="mt-4 divide-y divide-white/10">
            {data.announcements.map((item) => (
              <li
                key={item.id}
                className="flex flex-col justify-between gap-1 py-3 sm:flex-row sm:items-center"
              >
                <span className="text-sm text-zinc-300">{item.title}</span>
                <time dateTime={item.date} className="text-xs text-zinc-500">
                  {item.date}
                </time>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  );
}
