"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowRight,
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
      return <Zap className="h-5 w-5 text-emerald-400" />;
    case "clock":
      return <Clock className="h-5 w-5 text-emerald-400" />;
    case "lock":
      return <Lock className="h-5 w-5 text-emerald-400" />;
    case "devices":
      return <Smartphone className="h-5 w-5 text-emerald-400" />;
    default:
      return <Sparkles className="h-5 w-5 text-emerald-400" />;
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
      <div className="mx-auto max-w-5xl px-4 py-16 sm:px-6">
        <div className="animate-pulse space-y-8">
          <div className="mx-auto h-10 w-2/3 max-w-md rounded-xl bg-white/10" />
          <div className="mx-auto h-6 w-1/2 max-w-sm rounded-xl bg-white/10" />
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-36 rounded-2xl bg-white/5" />
            ))}
          </div>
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
        <h1 className="text-xl font-semibold text-zinc-100">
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
    <div className="mx-auto max-w-5xl px-4 py-14 sm:px-6 sm:py-20">
      {/* Hero */}
      <section className="text-center">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-3.5 py-1 text-xs font-medium text-zinc-300">
          <Sparkles className="h-3.5 w-3.5 text-emerald-400" />
          Arizona Simple Solution Assessment
        </span>
        <h1 className="mt-5 text-3xl font-semibold tracking-tight text-white sm:text-5xl">
          {data.title}
        </h1>
        <p className="mx-auto mt-4 max-w-2xl text-base text-zinc-400 sm:text-lg">
          {data.tagline}
        </p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          {isAuthenticated ? (
            <>
              <Link
                href="/chat"
                className="inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-semibold text-zinc-900 transition-colors hover:bg-zinc-200"
              >
                Open Chat
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/dashboard"
                className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-6 py-3 text-sm font-semibold text-zinc-200 transition-colors hover:bg-white/10"
              >
                Go to Dashboard
              </Link>
            </>
          ) : (
            <Link
              href="/login"
              className="inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-semibold text-zinc-900 transition-colors hover:bg-zinc-200"
            >
              Log in to Start Chatting
              <ArrowRight className="h-4 w-4" />
            </Link>
          )}
        </div>
      </section>

      {/* Stats */}
      <section aria-label="Platform statistics" className="mt-16">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          {data.stats.map((stat) => (
            <div
              key={stat.label}
              className="rounded-2xl border border-white/10 bg-[#2f2f2f]/50 p-6 text-center"
            >
              <p className="text-3xl font-semibold text-white">{stat.value}</p>
              <p className="mt-1 text-sm text-zinc-400">{stat.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section aria-label="Features" className="mt-14">
        <h2 className="text-lg font-semibold text-zinc-200">Capabilities</h2>
        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {data.features.map((feature) => (
            <div
              key={feature.id}
              className="rounded-2xl border border-white/10 bg-[#2f2f2f]/40 p-5 transition-colors hover:bg-[#2f2f2f]/70"
            >
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500/10">
                <FeatureIcon name={feature.icon} />
              </div>
              <h3 className="mt-4 text-sm font-semibold text-white">
                {feature.title}
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-zinc-400">
                {feature.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Announcements */}
      <section aria-label="Announcements" className="mt-14">
        <div className="rounded-2xl border border-white/10 bg-[#2f2f2f]/40 p-6 sm:p-8">
          <div className="flex items-center gap-2.5">
            <Megaphone className="h-5 w-5 text-emerald-400" />
            <h2 className="text-lg font-semibold text-white">Announcements</h2>
          </div>
          <ul className="mt-5 divide-y divide-white/10">
            {data.announcements.map((item) => (
              <li
                key={item.id}
                className="flex flex-col justify-between gap-1 py-3.5 sm:flex-row sm:items-center"
              >
                <span className="text-sm font-medium text-zinc-200">
                  {item.title}
                </span>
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
