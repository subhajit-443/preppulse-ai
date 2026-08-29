"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { startInterviewSession, parsePdfResume, getCurrentUser } from "@/lib/api";
import { FileText, Briefcase, User, Sparkles, Upload, Play, CheckCircle2, Lock, LogIn } from "lucide-react";
import Link from "next/link";

export default function InterviewSetupPage() {
  const router = useRouter();
  const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null);
  const [candidateName, setCandidateName] = useState("Candidate");
  const [targetRole, setTargetRole] = useState("Full-Stack Software Engineer");
  const [jobDescription, setJobDescription] = useState(
    "Seeking a Senior Full-Stack Software Engineer proficient in Next.js, React, Python FastAPI, PostgreSQL, REST APIs, System Architecture, and distributed async message queues."
  );
  const [resumeText, setResumeText] = useState(
    "Full-Stack Developer with 3+ years of experience architecting high-performance web applications using Next.js, React, Tailwind CSS, Python FastAPI, SQL databases, OAuth 2.0 security, and OpenAI API integrations."
  );
  const [parsingPdf, setParsingPdf] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const token = typeof window !== "undefined" ? localStorage.getItem("access_token") : null;
    if (!token) {
      setIsAuthenticated(false);
      return;
    }

    getCurrentUser(token)
      .then((user) => {
        setIsAuthenticated(true);
        if (user.full_name) {
          setCandidateName(user.full_name);
        }
      })
      .catch(() => {
        localStorage.removeItem("access_token");
        setIsAuthenticated(false);
      });
  }, []);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setParsingPdf(true);
    setError(null);
    try {
      const data = await parsePdfResume(file);
      if (data.extracted_text) {
        setResumeText(data.extracted_text);
      }
    } catch (err: any) {
      setError(err.message || "Failed to parse PDF file");
    } finally {
      setParsingPdf(false);
    }
  };

  const handleStartSession = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAuthenticated) {
      setError("You must be signed in to start an interview session.");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const res = await startInterviewSession({
        candidate_name: candidateName,
        target_role: targetRole,
        job_description: jobDescription,
        resume_text: resumeText,
      });

      router.push(`/interview/${res.session_id}`);
    } catch (err: any) {
      setError(err.message || "Failed to initiate session");
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-6 py-10 space-y-8">
      <div className="text-center space-y-2">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-xs font-semibold uppercase">
          <Sparkles className="h-3.5 w-3.5" /> Interview Setup & Ingestion
        </div>
        <h1 className="text-3xl font-black text-white">Configure Your 4-Round AI Mock Interview</h1>
        <p className="text-slate-400 text-sm max-w-xl mx-auto">
          Upload your resume and target job description. PrepPulse's AI engine parses both to synthesize 4 tailored interview rounds.
        </p>
      </div>

      {isAuthenticated === false && (
        <div className="p-6 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3 text-amber-300">
            <Lock className="h-6 w-6 flex-shrink-0" />
            <div>
              <p className="font-bold text-sm">Authentication Required</p>
              <p className="text-xs text-amber-400/80">Please sign in or create an account to launch an AI interview session.</p>
            </div>
          </div>
          <Link
            href="/auth"
            className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-xl transition-all shadow-md flex items-center gap-2 flex-shrink-0"
          >
            <LogIn className="h-4 w-4" />
            Sign In Now
          </Link>
        </div>
      )}

      {error && (
        <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400 text-sm text-center font-semibold">
          {error}
        </div>
      )}

      <form onSubmit={handleStartSession} className="bg-slate-900/80 border border-slate-800 rounded-2xl p-8 glass-panel space-y-6 shadow-2xl">
        {/* CANDIDATE NAME & TARGET ROLE */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-2">Candidate Full Name</label>
            <div className="relative">
              <User className="absolute left-3 top-3 h-4 w-4 text-slate-500" />
              <input
                type="text"
                required
                value={candidateName}
                onChange={(e) => setCandidateName(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-10 pr-4 py-2.5 text-sm text-slate-100 focus:outline-none focus:border-indigo-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-2">Target Job Role</label>
            <div className="relative">
              <Briefcase className="absolute left-3 top-3 h-4 w-4 text-slate-500" />
              <input
                type="text"
                required
                value={targetRole}
                onChange={(e) => setTargetRole(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-10 pr-4 py-2.5 text-sm text-slate-100 focus:outline-none focus:border-indigo-500"
              />
            </div>
          </div>
        </div>

        {/* JOB DESCRIPTION */}
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-2">Target Job Description (JD)</label>
          <textarea
            required
            rows={4}
            value={jobDescription}
            onChange={(e) => setJobDescription(e.target.value)}
            placeholder="Paste job description requirements..."
            className="w-full bg-slate-950 border border-slate-800 rounded-xl p-4 text-sm text-slate-100 focus:outline-none focus:border-indigo-500 font-mono leading-relaxed"
          />
        </div>

        {/* RESUME TEXT & PDF PARSER */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-300">Resume Content</label>
            <label className="cursor-pointer inline-flex items-center gap-2 px-3 py-1 bg-slate-800 hover:bg-slate-700 text-xs text-indigo-300 font-semibold rounded-lg transition-colors border border-slate-700">
              <Upload className="h-3.5 w-3.5" />
              {parsingPdf ? "Parsing PDF..." : "Upload PDF Resume"}
              <input type="file" accept=".pdf" onChange={handleFileUpload} className="hidden" />
            </label>
          </div>
          <textarea
            required
            rows={5}
            value={resumeText}
            onChange={(e) => setResumeText(e.target.value)}
            placeholder="Paste your resume text here..."
            className="w-full bg-slate-950 border border-slate-800 rounded-xl p-4 text-sm text-slate-100 focus:outline-none focus:border-indigo-500 font-mono leading-relaxed"
          />
        </div>

        {/* START BUTTON */}
        {isAuthenticated === false ? (
          <Link
            href="/auth"
            className="w-full py-4 bg-indigo-600 hover:bg-indigo-500 text-white font-black rounded-xl transition-all shadow-xl text-base flex items-center justify-center gap-3"
          >
            <LogIn className="h-5 w-5" />
            Sign In Required to Start Interview
          </Link>
        ) : (
          <button
            type="submit"
            disabled={loading || parsingPdf}
            className="w-full py-4 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-black rounded-xl transition-all shadow-xl shadow-indigo-600/30 text-base flex items-center justify-center gap-3"
          >
            {loading ? "Synthesizing 4 Interview Rounds..." : "Launch Real-Time AI Interview"}
            <Play className="h-5 w-5 fill-current" />
          </button>
        )}
      </form>
    </div>
  );
}
