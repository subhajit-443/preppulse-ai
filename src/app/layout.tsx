import "./globals.css";
import React from "react";
import Navbar from "@/components/Navbar";

export const metadata = {
  title: "PrepPulse AI | Multi-Round AI Interview Preparation Platform",
  description: "Real-Time Voice & Text Multi-Round Mock Interview Platform Powered by AI",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans">
        {/* GLOBAL NAVIGATION BAR */}
        <Navbar />

        {/* MAIN CONTENT AREA */}
        <main className="flex-1">{children}</main>

        {/* FOOTER */}
        <footer className="border-t border-slate-900 bg-slate-950 py-8 text-center text-xs text-slate-500">
          <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-4">
            <div>© 2026 PrepPulse AI Platform. All rights reserved.</div>
            <div className="flex gap-6">
              <span className="hover:text-slate-400 cursor-pointer">Privacy Policy</span>
              <span className="hover:text-slate-400 cursor-pointer">Terms of Service</span>
              <span className="hover:text-slate-400 cursor-pointer">FastAPI + Next.js Stack</span>
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}
