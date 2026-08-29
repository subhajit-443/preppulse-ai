"use client";

import React, { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { fetchAnalytics } from "@/lib/api";
import {
  Radar,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from "recharts";
import { Award, MessageSquare, Mic, Zap, CheckCircle2, AlertCircle, Clock, ChevronRight } from "lucide-react";

interface AnalyticsData {
  session_id: string;
  candidate_name: string;
  target_role: string;
  overall_score: number;
  competencies: { subject: string; score: number }[];
  round_scores: { round: string; score: number }[];
  communication: { wpm: number; silence_sec: number; filler_words: number };
  star_breakdown: { label: string; pct: number; color: string }[];
  strengths: string[];
  improvements: string[];
  transcripts: any[];
  created_at: string;
}

export default function DashboardPage() {
  const params = useParams();
  const sessionId = params.id as string;
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadData() {
      try {
        const res = await fetchAnalytics(sessionId);
        setData(res);
      } catch (err: any) {
        setError(err.message || "Failed to load dashboard data");
      } finally {
        setLoading(false);
      }
    }
    if (sessionId) {
      loadData();
    }
  }, [sessionId]);

  if (loading) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center space-y-4">
        <Zap className="h-10 w-10 text-indigo-500 animate-pulse" />
        <p className="text-slate-400 text-sm font-medium">Computing Multi-Round Interview Analytics...</p>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="max-w-xl mx-auto my-20 p-6 bg-slate-900 border border-slate-800 rounded-2xl text-center space-y-4">
        <AlertCircle className="h-10 w-10 text-rose-500 mx-auto" />
        <h2 className="text-lg font-bold text-white">Dashboard Error</h2>
        <p className="text-xs text-slate-400">{error || "Could not retrieve analytics data."}</p>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto p-6 space-y-8 font-sans">
      {/* HEADER SECTION */}
      <header className="flex flex-col md:flex-row md:items-center md:justify-between pb-6 border-b border-slate-800 gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-white flex items-center gap-3">
            <Zap className="h-8 w-8 text-indigo-400" />
            PrepPulse AI Performance Report
          </h1>
          <p className="text-slate-400 text-sm mt-1">
            Candidate: <span className="font-semibold text-slate-200">{data.candidate_name}</span> • Role:{" "}
            <span className="font-semibold text-indigo-300">{data.target_role}</span> • Session ID:{" "}
            <span className="font-mono text-slate-400">{data.session_id.substring(0, 8)}</span>
          </p>
        </div>
        <div className="flex items-center bg-slate-900 border border-slate-800 rounded-xl px-6 py-3 gap-4 shadow-lg">
          <Award className="h-10 w-10 text-amber-400" />
          <div>
            <div className="text-xs uppercase tracking-wider text-slate-400 font-semibold">Overall Readiness</div>
            <div className="text-2xl font-black text-amber-400">{data.overall_score} / 100</div>
          </div>
        </div>
      </header>

      {/* METRICS CARDS GRID */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 flex items-center gap-4">
          <div className="p-3 bg-blue-500/10 text-blue-400 rounded-lg">
            <Mic className="h-6 w-6" />
          </div>
          <div>
            <div className="text-xs text-slate-400 font-medium">Pace (Words / Min)</div>
            <div className="text-2xl font-bold text-white mt-1">{data.communication.wpm} WPM</div>
            <div className="text-xs text-emerald-400 mt-0.5">Optimal pace (130-150 range)</div>
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 flex items-center gap-4">
          <div className="p-3 bg-rose-500/10 text-rose-400 rounded-lg">
            <MessageSquare className="h-6 w-6" />
          </div>
          <div>
            <div className="text-xs text-slate-400 font-medium">Filler Word Count</div>
            <div className="text-2xl font-bold text-white mt-1">{data.communication.filler_words} occurrences</div>
            <div className="text-xs text-slate-400 mt-0.5">"um", "like", "basically"</div>
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 flex items-center gap-4">
          <div className="p-3 bg-amber-500/10 text-amber-400 rounded-lg">
            <Clock className="h-6 w-6" />
          </div>
          <div>
            <div className="text-xs text-slate-400 font-medium">Total Silence / Pause</div>
            <div className="text-2xl font-bold text-white mt-1">{data.communication.silence_sec}s</div>
            <div className="text-xs text-emerald-400 mt-0.5">Healthy thinking pause length</div>
          </div>
        </div>
      </div>

      {/* CHARTS GRID */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* RADAR CHART: COMPETENCY BREAKDOWN */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 flex flex-col">
          <h2 className="text-lg font-bold text-white mb-2">Candidate Competency Breakdown</h2>
          <p className="text-xs text-slate-400 mb-6">Multi-dimensional evaluation across technical and behavioral soft skills.</p>
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart cx="50%" cy="50%" outerRadius="80%" data={data.competencies}>
                <PolarGrid stroke="#334155" />
                <PolarAngleAxis dataKey="subject" stroke="#94A3B8" tick={{ fill: "#94A3B8", fontSize: 12 }} />
                <PolarRadiusAxis angle={30} domain={[0, 100]} stroke="#475569" />
                <Radar name="Candidate Score" dataKey="score" stroke="#6366F1" fill="#6366F1" fillOpacity={0.4} />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* BAR CHART: PERFORMANCE SCORE PER ROUND */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 flex flex-col">
          <h2 className="text-lg font-bold text-white mb-2">Performance Score per Interview Round</h2>
          <p className="text-xs text-slate-400 mb-6">Normalized score breakdown out of 100 for each evaluated stage.</p>
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.round_scores} margin={{ top: 10, right: 30, left: 0, bottom: 20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                <XAxis dataKey="round" stroke="#94A3B8" tick={{ fill: "#94A3B8", fontSize: 11 }} />
                <YAxis domain={[0, 100]} stroke="#94A3B8" />
                <Tooltip contentStyle={{ backgroundColor: "#0F172A", borderColor: "#334155", borderRadius: "8px" }} />
                <Bar dataKey="score" radius={[6, 6, 0, 0]}>
                  {data.round_scores.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={index % 2 === 0 ? "#8B5CF6" : "#3B82F6"} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* STAR FRAMEWORK BREAKDOWN */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
        <h2 className="text-lg font-bold text-white mb-2">Behavioral Response Alignment (STAR Framework)</h2>
        <p className="text-xs text-slate-400 mb-4">Percentage distribution of Situation vs. Action vs. Result in candidate responses.</p>
        
        <div className="w-full bg-slate-800 rounded-full h-6 flex overflow-hidden p-1 gap-1">
          {data.star_breakdown.map((item, idx) => (
            <div
              key={idx}
              className="h-full rounded-sm flex items-center justify-center text-[10px] font-bold text-white transition-all duration-500"
              style={{ width: `${item.pct}%`, backgroundColor: item.color }}
            >
              {item.label} ({item.pct}%)
            </div>
          ))}
        </div>

        <div className="grid grid-cols-3 gap-4 mt-6">
          {data.star_breakdown.map((item, idx) => (
            <div key={idx} className="bg-slate-950 border border-slate-800 p-3 rounded-lg text-center">
              <span className="inline-block w-3 h-3 rounded-full mr-2" style={{ backgroundColor: item.color }}></span>
              <span className="text-xs font-medium text-slate-300">{item.label} Ratio</span>
              <div className="text-lg font-bold text-white mt-1">{item.pct}%</div>
            </div>
          ))}
        </div>
      </div>

      {/* STRENGTHS & IMPROVEMENTS */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-4">
          <h3 className="text-base font-bold text-emerald-400 flex items-center gap-2">
            <CheckCircle2 className="h-5 w-5" /> Key Strengths Demonstrated
          </h3>
          <ul className="space-y-2.5">
            {data.strengths.map((s, i) => (
              <li key={i} className="text-xs text-slate-300 flex items-start gap-2">
                <ChevronRight className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" />
                <span>{s}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-4">
          <h3 className="text-base font-bold text-amber-400 flex items-center gap-2">
            <AlertCircle className="h-5 w-5" /> Areas for Targeted Growth
          </h3>
          <ul className="space-y-2.5">
            {data.improvements.map((imp, i) => (
              <li key={i} className="text-xs text-slate-300 flex items-start gap-2">
                <ChevronRight className="h-4 w-4 text-amber-400 shrink-0 mt-0.5" />
                <span>{imp}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
