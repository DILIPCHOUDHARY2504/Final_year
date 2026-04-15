"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { auth } from "@/lib/firebase";
import { onAuthStateChanged } from "firebase/auth";
import { AnalysisCard } from "@/components/journal/AnalysisCard";
import { Analysis } from "@/lib/types";
import toast from "react-hot-toast";
import confetti from "canvas-confetti";
import { PenTool, Brain } from "lucide-react";
import { StressCalibration } from "@/components/journal/StressCalibration";

export default function JournalPage() {
  const [text, setText] = useState("");
  const [wordCount, setWordCount] = useState(0);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysis, setAnalysis] = useState<Analysis | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [userId, setUserId] = useState<string | null>(null);
  const [currentEntryId, setCurrentEntryId] = useState<string | null>(null);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (user) => {
      if (user) {
        setUserId(user.uid);
        const t = await user.getIdToken();
        setToken(t);
      }
    });
    return () => unsub();
  }, []);

  useEffect(() => {
    // Load draft
    const draft = localStorage.getItem("journal_draft");
    if (draft && !analysis) {
      setText(draft);
    }
  }, [analysis]);

  useEffect(() => {
    // Autosave
    if (!analysis) {
      const timer = setTimeout(() => {
        localStorage.setItem("journal_draft", text);
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, [text, analysis]);

  useEffect(() => {
    setWordCount(text.trim() === "" ? 0 : text.trim().split(/\s+/).length);
  }, [text]);

  const handleSubmit = async () => {
    if (wordCount < 10) {
      toast.error("Please write a bit more so I can understand you better.");
      return;
    }
    
    if (!token || !userId) {
      toast.error("Authentication error. Please log in again.");
      return;
    }

    setIsAnalyzing(true);
    
    try {
      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({
          journalText: text,
          userId,
          studentGoal: "General wellbeing" // Ideally fetch from user doc
        })
      });

      const data = await res.json();
      
      if (!res.ok) {
        throw new Error(data.error || "Analysis failed");
      }

      setAnalysis(data.analysis);
      if (data.entryId) {
        console.log("Calibration Triggered: ", data.entryId);
        setCurrentEntryId(data.entryId);
      } else {
        console.warn("No entryId received from API");
      }
      localStorage.removeItem("journal_draft");
      
      // Fire confetti for XP
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#9b8bf4', '#b6acfa', '#ffffff']
      });
      
      toast.success(`You earned ${data.xpEarned} XP!`, {
        icon: '✨',
      });
      
    } catch (error) {
      toast.error((error as Error).message);
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="min-h-screen bg-ethereal-dark pt-12 px-6 pb-24 md:pl-[240px]">
      
      <div className="max-w-4xl mx-auto">
        <header className="mb-12 flex items-end justify-between">
          <div>
            <h2 className="text-ethereal-primary uppercase tracking-widest text-xs font-medium mb-2">Reflective Space</h2>
            <h1 className="text-4xl md:text-5xl font-serif text-white">How does your soul feel today?</h1>
            <p className="text-ethereal-muted mt-2">Start typing your thoughts here... let them flow like a quiet river...</p>
          </div>
          <div className="hidden md:flex w-16 h-16 rounded-full bg-white/5 border border-white/10 items-center justify-center text-ethereal-muted">
            <PenTool className="w-6 h-6" />
          </div>
        </header>

        <AnimatePresence mode="wait">
          {!analysis && !isAnalyzing ? (
            <motion.div 
              key="editor"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20, filter: "blur(10px)" }}
              className="relative"
            >
              <textarea
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="I'm feeling..."
                className="w-full min-h-[50vh] bg-transparent text-xl md:text-2xl text-white font-serif leading-relaxed placeholder:text-ethereal-muted/30 focus:outline-none resize-none"
              />
              
              <div className="sticky bottom-0 py-6 flex items-center justify-between border-t border-ethereal-border/50 bg-ethereal-dark/80 backdrop-blur-md">
                <span className="text-ethereal-muted text-sm font-medium">
                  {wordCount} words
                </span>
                
                <button
                  onClick={handleSubmit}
                  disabled={wordCount < 10}
                  className="px-6 py-3 rounded-full bg-ethereal-primary/10 border border-ethereal-primary text-ethereal-primary text-sm font-medium flex items-center gap-2 hover:bg-ethereal-primary hover:text-white transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <Brain className="w-4 h-4" />
                  Ethereal Insight Engine
                </button>
              </div>
            </motion.div>
          ) : isAnalyzing ? (
            <motion.div 
              key="loader"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="min-h-[50vh] flex flex-col items-center justify-center"
            >
              <motion.div 
                animate={{ scale: [0.9, 1.1, 0.9], opacity: [0.5, 1, 0.5] }}
                transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
                className="w-32 h-32 rounded-full border border-ethereal-primary/30 flex items-center justify-center glow-box mb-8 relative"
              >
                <div className="absolute inset-0 rounded-full bg-ethereal-primary/10 blur-xl" />
                <Brain className="w-8 h-8 text-ethereal-primary" />
              </motion.div>
              <h2 className="text-2xl font-serif text-white mb-2">Reading your thoughts...</h2>
              <p className="text-ethereal-muted">Please breathe patiently while I reflect.</p>
            </motion.div>
          ) : (
            <motion.div 
              key="analysis"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
            >
              <div className="glass-panel p-8 mb-12">
                <p className="text-lg md:text-xl text-white/80 font-serif leading-relaxed whitespace-pre-wrap">
                  {text}
                </p>
              </div>
              
              <div className="flex items-center justify-center">
                <button className="px-6 py-2 rounded-full border border-ethereal-border bg-ethereal-card text-ethereal-muted text-xs hover:text-white transition-colors flex items-center gap-2 glow-box z-10 relative">
                  <Brain className="w-4 h-4 text-ethereal-primary" />
                  ETHEREAL INSIGHT ENGINE
                </button>
              </div>
              
              {analysis && <AnalysisCard analysis={analysis} />}

              {analysis && userId && currentEntryId && (
                <div className="mt-12 mb-24">
                   <StressCalibration userId={userId} entryId={currentEntryId} />
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
