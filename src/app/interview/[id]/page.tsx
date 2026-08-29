"use client";

import React, { useState, useEffect, useRef } from "react";
import { useParams, useRouter } from "next/navigation";
import { submitAnswer, submitProbeAnswer } from "@/lib/api";
import { Mic, MicOff, Send, Volume2, VolumeX, Sparkles, Brain, CheckCircle2, ArrowRight, ShieldAlert, Loader2 } from "lucide-react";

interface QuestionData {
  question_number: number;
  round_type: string;
  round_name: string;
  question_text: string;
  context_tip?: string;
}

export default function InterviewEnginePage() {
  const params = useParams();
  const router = useRouter();
  const sessionId = params.id as string;

  const [currentQuestion, setCurrentQuestion] = useState<QuestionData>({
    question_number: 1,
    round_type: "hr_behavioral",
    round_name: "HR & Behavioral Round",
    question_text: "Tell me about a challenging project on your resume where you had to adapt under tight deadlines. Please frame your response using the STAR method (Situation, Task, Action, Result).",
    context_tip: "Focus on your individual contributions, specific actions taken, and measurable results achieved.",
  });

  const [answerMode, setAnswerMode] = useState<"voice" | "text">("voice");
  const [answerText, setAnswerText] = useState("");
  const [isRecording, setIsRecording] = useState(false);
  const [isSpeakingTTS, setIsSpeakingTTS] = useState(false);
  
  // Probing State
  const [isProbingMode, setIsProbingMode] = useState(false);
  const [probingQuestion, setProbingQuestion] = useState<string | null>(null);
  const [probingAnswerText, setProbingAnswerText] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Speech Recognition setup
  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    const token = typeof window !== "undefined" ? localStorage.getItem("access_token") : null;
    if (!token) {
      router.push("/auth");
      return;
    }
  }, [router]);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      if (SpeechRecognition) {
        const recognition = new SpeechRecognition();
        recognition.continuous = true;
        recognition.interimResults = true;
        recognition.lang = "en-US";

        recognition.onresult = (event: any) => {
          let transcript = "";
          for (let i = event.resultIndex; i < event.results.length; i++) {
            transcript += event.results[i][0].transcript;
          }
          if (isProbingMode) {
            setProbingAnswerText((prev) => (prev ? prev + " " + transcript : transcript));
          } else {
            setAnswerText((prev) => (prev ? prev + " " + transcript : transcript));
          }
        };

        recognition.onerror = (err: any) => {
          console.warn("Speech recognition notice:", err);
          setIsRecording(false);
        };

        recognition.onend = () => {
          setIsRecording(false);
        };

        recognitionRef.current = recognition;
      }
    }
  }, [isProbingMode]);

  const toggleRecording = () => {
    if (!recognitionRef.current) {
      alert("Browser native Web Speech API is not supported in this browser. Please use Text Mode.");
      setAnswerMode("text");
      return;
    }

    if (isRecording) {
      recognitionRef.current.stop();
      setIsRecording(false);
    } else {
      try {
        recognitionRef.current.start();
        setIsRecording(true);
      } catch (err) {
        console.warn("Error starting speech recognition:", err);
      }
    }
  };

  const handleTTS = (textToSpeak: string) => {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      if (isSpeakingTTS) {
        window.speechSynthesis.cancel();
        setIsSpeakingTTS(false);
        return;
      }

      const utterance = new SpeechSynthesisUtterance(textToSpeak);
      utterance.rate = 1.0;
      utterance.pitch = 1.0;
      utterance.onend = () => setIsSpeakingTTS(false);
      utterance.onerror = () => setIsSpeakingTTS(false);

      setIsSpeakingTTS(true);
      window.speechSynthesis.speak(utterance);
    }
  };

  const handleSubmitMainAnswer = async () => {
    if (!answerText.trim()) return;

    if (isRecording && recognitionRef.current) {
      recognitionRef.current.stop();
      setIsRecording(false);
    }

    setSubmitting(true);
    setError(null);

    try {
      const res = await submitAnswer({
        session_id: sessionId,
        question_number: currentQuestion.question_number,
        user_answer: answerText,
        audio_wpm: 138,
        filler_word_count: 3,
        silence_duration: 8,
      });

      if (res.probing_required && res.probing_question) {
        setIsProbingMode(true);
        setProbingQuestion(res.probing_question);
        // Play probing question TTS automatically
        handleTTS(res.probing_question);
      }
    } catch (err: any) {
      setError(err.message || "Error submitting answer");
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmitProbeAnswer = async () => {
    if (!probingAnswerText.trim()) return;

    if (isRecording && recognitionRef.current) {
      recognitionRef.current.stop();
      setIsRecording(false);
    }

    setSubmitting(true);
    setError(null);

    try {
      const res = await submitProbeAnswer({
        session_id: sessionId,
        question_number: currentQuestion.question_number,
        probing_answer: probingAnswerText,
      });

      if (res.is_completed || !res.next_question) {
        router.push(`/dashboard/${sessionId}`);
      } else {
        // Reset state for next round
        setIsProbingMode(false);
        setProbingQuestion(null);
        setAnswerText("");
        setProbingAnswerText("");
        setCurrentQuestion(res.next_question);
        // Speak next question TTS
        handleTTS(res.next_question.question_text);
      }
    } catch (err: any) {
      setError(err.message || "Error submitting probing answer");
    } finally {
      setSubmitting(false);
    }
  };

  const roundsList = [
    { type: "hr_behavioral", name: "HR & Behavioral" },
    { type: "technical_theory", name: "Technical Theory" },
    { type: "system_design", name: "System Design" },
    { type: "managerial", name: "Managerial" },
  ];

  return (
    <div className="max-w-5xl mx-auto p-6 space-y-8">
      {/* ROUND PROGRESS BAR */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 glass-panel flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-indigo-600/20 text-indigo-400 rounded-xl border border-indigo-500/30">
            <Brain className="h-6 w-6" />
          </div>
          <div>
            <div className="text-xs uppercase tracking-wider text-slate-400 font-bold">Active Round</div>
            <div className="text-lg font-black text-white">{currentQuestion.round_name}</div>
          </div>
        </div>

        {/* STEPPERS */}
        <div className="flex items-center gap-2">
          {roundsList.map((r, i) => {
            const isActive = currentQuestion.question_number === i + 1;
            const isDone = currentQuestion.question_number > i + 1;
            return (
              <div
                key={i}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all ${
                  isActive
                    ? "bg-indigo-600 text-white border-indigo-500 shadow-md shadow-indigo-600/30"
                    : isDone
                    ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/30"
                    : "bg-slate-950 text-slate-500 border-slate-800"
                }`}
              >
                Round 0{i + 1}
              </div>
            );
          })}
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400 text-sm text-center font-semibold">
          {error}
        </div>
      )}

      {/* QUESTION CARD */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-8 glass-panel space-y-6 shadow-2xl relative overflow-hidden">
        <div className="flex items-center justify-between">
          <span className="px-3 py-1 bg-indigo-500/10 text-indigo-400 text-xs font-bold rounded-full border border-indigo-500/20 uppercase tracking-wider">
            Question {currentQuestion.question_number} of 4
          </span>
          <button
            onClick={() => handleTTS(isProbingMode && probingQuestion ? probingQuestion : currentQuestion.question_text)}
            className="flex items-center gap-2 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold rounded-lg border border-slate-700 transition-colors"
          >
            {isSpeakingTTS ? <VolumeX className="h-4 w-4 text-rose-400" /> : <Volume2 className="h-4 w-4 text-indigo-400" />}
            {isSpeakingTTS ? "Stop Audio" : "Listen Audio"}
          </button>
        </div>

        {!isProbingMode ? (
          <>
            <h2 className="text-xl sm:text-2xl font-bold text-white leading-relaxed">
              {currentQuestion.question_text}
            </h2>
            {currentQuestion.context_tip && (
              <p className="text-xs text-indigo-300/80 bg-indigo-950/40 p-3 rounded-xl border border-indigo-900/50">
                💡 <span className="font-semibold">Evaluator Tip:</span> {currentQuestion.context_tip}
              </p>
            )}
          </>
        ) : (
          <div className="space-y-4 border-l-4 border-amber-500 pl-4 py-1">
            <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-400">
              <Sparkles className="h-4 w-4" /> Adaptive Probing Follow-Up Question
            </div>
            <h3 className="text-xl font-bold text-amber-100">{probingQuestion}</h3>
            <p className="text-xs text-slate-400">
              The AI interviewer requires clarification on your response before concluding this round.
            </p>
          </div>
        )}

        {/* INPUT MODE CONTROLS */}
        <div className="flex items-center justify-between pt-4 border-t border-slate-800">
          <div className="flex items-center bg-slate-950 p-1 rounded-xl border border-slate-800 gap-1">
            <button
              onClick={() => setAnswerMode("voice")}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
                answerMode === "voice" ? "bg-indigo-600 text-white shadow-md" : "text-slate-400 hover:text-slate-200"
              }`}
            >
              <Mic className="h-3.5 w-3.5" /> Voice Mode
            </button>
            <button
              onClick={() => setAnswerMode("text")}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
                answerMode === "text" ? "bg-indigo-600 text-white shadow-md" : "text-slate-400 hover:text-slate-200"
              }`}
            >
              Text Mode
            </button>
          </div>

          {answerMode === "voice" && (
            <button
              onClick={toggleRecording}
              className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition-all border ${
                isRecording
                  ? "bg-rose-600 text-white border-rose-500 recording-pulse"
                  : "bg-slate-800 hover:bg-slate-700 text-slate-200 border-slate-700"
              }`}
            >
              {isRecording ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4 text-indigo-400" />}
              {isRecording ? "Stop Dictation" : "Start Recording"}
            </button>
          )}
        </div>

        {/* RESPONSE TEXTAREA */}
        <div>
          <textarea
            rows={5}
            value={isProbingMode ? probingAnswerText : answerText}
            onChange={(e) => (isProbingMode ? setProbingAnswerText(e.target.value) : setAnswerText(e.target.value))}
            placeholder={
              isRecording
                ? "Listening... Speak your answer into your microphone..."
                : isProbingMode
                ? "Type or speak your follow-up probing answer..."
                : "Type your answer here or click 'Start Recording' for voice mode..."
            }
            className="w-full bg-slate-950 border border-slate-800 rounded-xl p-4 text-sm text-slate-100 placeholder-slate-600 focus:outline-none focus:border-indigo-500 leading-relaxed font-sans"
          />
        </div>

        {/* SUBMIT ACTION */}
        <div className="flex justify-end pt-2">
          {!isProbingMode ? (
            <button
              onClick={handleSubmitMainAnswer}
              disabled={submitting || !answerText.trim()}
              className="px-6 py-3 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white font-bold rounded-xl transition-all shadow-lg shadow-indigo-600/20 text-sm flex items-center gap-2"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" /> Evaluating Answer...
                </>
              ) : (
                <>
                  Submit Answer for Probing Evaluation <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
          ) : (
            <button
              onClick={handleSubmitProbeAnswer}
              disabled={submitting || !probingAnswerText.trim()}
              className="px-6 py-3 bg-amber-600 hover:bg-amber-500 disabled:opacity-50 text-white font-bold rounded-xl transition-all shadow-lg shadow-amber-600/20 text-sm flex items-center gap-2"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" /> Finalizing Round...
                </>
              ) : (
                <>
                  Submit Probe & Proceed <CheckCircle2 className="h-4 w-4" />
                </>
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
