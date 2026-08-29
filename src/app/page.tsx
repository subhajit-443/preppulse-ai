"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, Mic, Shield, Sparkles, Brain, Cpu, MessageSquare, BarChart3, CheckCircle } from "lucide-react";

export default function LandingPage() {
  const rounds = [
    {
      num: "01",
      title: "HR & Behavioral Round",
      desc: "Evaluates cultural fit, executive presentation, and past experiences using the STAR method framework.",
      color: "from-blue-500/20 to-indigo-500/10 border-blue-500/30",
      badge: "STAR Framework",
    },
    {
      num: "02",
      title: "Technical Theory & Problem Solving",
      desc: "Tests CS fundamentals (Data Structures, Algorithms, DBMS, OS, Computer Networks) via conceptual explanations.",
      color: "from-purple-500/20 to-pink-500/10 border-purple-500/30",
      badge: "Core Fundamentals",
    },
    {
      num: "03",
      title: "System Design & Architecture",
      desc: "Assesses high-level architecture, scalability trade-offs, DB selection, message queues, and API design.",
      color: "from-emerald-500/20 to-teal-500/10 border-emerald-500/30",
      badge: "High Scale Arch",
    },
    {
      num: "04",
      title: "Managerial & Situational Round",
      desc: "Evaluates conflict resolution under tight deadlines, leadership, decision-making, and cross-team communication.",
      color: "from-amber-500/20 to-orange-500/10 border-amber-500/30",
      badge: "Leadership & Scope",
    },
  ];

  return (
    <div className="space-y-24 pb-20">
      {/* HERO SECTION */}
      <section className="relative pt-20 pb-16 px-6 text-center max-w-5xl mx-auto space-y-8">
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-xs font-semibold uppercase tracking-wider">
          <Sparkles className="h-4 w-4" /> Real-Time Voice & Text Interview Prep
        </div>

        <h1 className="text-4xl sm:text-6xl font-black tracking-tight text-white leading-tight">
          Master the <span className="bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">4 Authentic Interview Rounds</span> with AI
        </h1>

        <p className="text-lg sm:text-xl text-slate-400 max-w-3xl mx-auto leading-relaxed">
          Simulate rigorous mock interviews with adaptive probing follow-up questions, dual voice/text modes, and deep Recharts competency analytics.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
          <Link
            href="/setup"
            className="w-full sm:w-auto px-8 py-4 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-bold rounded-xl shadow-xl shadow-indigo-600/30 transition-all flex items-center justify-center gap-3 text-base"
          >
            Start Mock Interview Session <ArrowRight className="h-5 w-5" />
          </Link>
          <Link
            href="/auth"
            className="w-full sm:w-auto px-8 py-4 bg-slate-900 border border-slate-800 hover:border-slate-700 text-slate-200 font-semibold rounded-xl transition-all"
          >
            Sign In / OAuth Setup
          </Link>
        </div>
      </section>

      {/* 4 INTERVIEW ROUNDS CARDS */}
      <section className="max-w-7xl mx-auto px-6 space-y-12">
        <div className="text-center space-y-3">
          <h2 className="text-3xl font-extrabold text-white">Comprehensive 4-Round State Machine</h2>
          <p className="text-slate-400 text-sm max-w-2xl mx-auto">
            Experience a structured, realistic technical candidate evaluation pipeline built from enterprise hiring rubrics.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {rounds.map((r, i) => (
            <div
              key={i}
              className={`p-8 rounded-2xl bg-gradient-to-br ${r.color} border glass-card space-y-4 hover:scale-[1.01] transition-transform`}
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono font-bold text-slate-400">{r.num} / 04</span>
                <span className="px-3 py-1 bg-slate-900/80 rounded-full text-xs font-semibold text-slate-300 border border-slate-700">
                  {r.badge}
                </span>
              </div>
              <h3 className="text-xl font-bold text-white">{r.title}</h3>
              <p className="text-slate-300 text-sm leading-relaxed">{r.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* DUAL MODE & PROBING ENGINE FEATURES */}
      <section className="max-w-7xl mx-auto px-6 grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="p-6 bg-slate-900/60 border border-slate-800 rounded-2xl space-y-3">
          <div className="p-3 bg-indigo-500/10 text-indigo-400 rounded-xl w-fit">
            <Mic className="h-6 w-6" />
          </div>
          <h3 className="text-lg font-bold text-white">Dual-Mode Audio & Text Engine</h3>
          <p className="text-sm text-slate-400 leading-relaxed">
            Speak using native Web Speech STT or Whisper API, with speech synthesis audio playback and interactive text chat fallback.
          </p>
        </div>

        <div className="p-6 bg-slate-900/60 border border-slate-800 rounded-2xl space-y-3">
          <div className="p-3 bg-purple-500/10 text-purple-400 rounded-xl w-fit">
            <Brain className="h-6 w-6" />
          </div>
          <h3 className="text-lg font-bold text-white">Adaptive Probing Rule</h3>
          <p className="text-sm text-slate-400 leading-relaxed">
            For every question answered, PrepPulse generates 1 sharp follow-up probe to test trade-offs before proceeding.
          </p>
        </div>

        <div className="p-6 bg-slate-900/60 border border-slate-800 rounded-2xl space-y-3">
          <div className="p-3 bg-pink-500/10 text-pink-400 rounded-xl w-fit">
            <BarChart3 className="h-6 w-6" />
          </div>
          <h3 className="text-lg font-bold text-white">Recharts Competency Analytics</h3>
          <p className="text-sm text-slate-400 leading-relaxed">
            Analyze your performance with Radar competency maps, WPM/silence tracking, filler-word counters, and STAR alignment ratios.
          </p>
        </div>
      </section>
    </div>
  );
}
