"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Play, Pause, RotateCcw, Brain, Flower2, BookOpen } from "lucide-react";
import confetti from "canvas-confetti";
import toast from "react-hot-toast";
import { auth, db } from "@/lib/firebase";
import { doc, getDoc, updateDoc, increment } from "firebase/firestore";
import { onAuthStateChanged, User as FirebaseUser } from "firebase/auth";
import { calculateLevel } from "@/lib/xp";

type Mode = "study" | "meditation" | "reading";

const MODES = {
  study: {
    id: "study" as Mode,
    name: "Deep Study",
    icon: <Brain className="w-5 h-5" />,
    duration: 25 * 60, // 25 min in seconds
    color: "from-blue-600/40 via-blue-900/20 to-ethereal-dark",
    ring: "text-blue-500",
    shadow: "shadow-blue-500/20",
  },
  meditation: {
    id: "meditation" as Mode,
    name: "Meditation",
    icon: <Flower2 className="w-5 h-5" />,
    duration: 10 * 60, // 10 min
    color: "from-purple-600/40 via-fuchsia-900/20 to-ethereal-dark",
    ring: "text-fuchsia-500",
    shadow: "shadow-fuchsia-500/20",
  },
  reading: {
    id: "reading" as Mode,
    name: "Reading",
    icon: <BookOpen className="w-5 h-5" />,
    duration: 30 * 60, // 30 min
    color: "from-teal-600/40 via-emerald-900/20 to-ethereal-dark",
    ring: "text-emerald-500",
    shadow: "shadow-emerald-500/20",
  }
};

export default function FocusPage() {
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [mode, setMode] = useState<Mode>("study");
  const [timeLeft, setTimeLeft] = useState(MODES.study.duration);
  const [isActive, setIsActive] = useState(false);
  
  const currentMode = MODES[mode];
  const progress = ((currentMode.duration - timeLeft) / currentMode.duration) * 100;
  
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, u => setUser(u));
    return () => unsub();
  }, []);

  // Timer logic
  useEffect(() => {
    let interval: NodeJS.Timeout;
    
    if (isActive && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft((time) => {
          if (time <= 1) {
            handleComplete();
            return 0;
          }
          return time - 1;
        });
      }, 1000);
    } else if (timeLeft === 0) {
      setIsActive(false);
    }

    return () => clearInterval(interval);
  }, [isActive, timeLeft]); // eslint-disable-line react-hooks/exhaustive-deps

  // Handle Mode Switch
  const switchMode = (newMode: Mode) => {
    setMode(newMode);
    setTimeLeft(MODES[newMode].duration);
    setIsActive(false);
  };

  const toggleTimer = () => {
    if (timeLeft === 0) {
      setTimeLeft(currentMode.duration);
    }
    setIsActive(!isActive);
  };

  const resetTimer = () => {
    setIsActive(false);
    setTimeLeft(currentMode.duration);
  };

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const handleComplete = async () => {
    setIsActive(false);
    
    // Trigger visual confetti
    confetti({
      particleCount: 150,
      spread: 70,
      origin: { y: 0.6 },
      colors: mode === 'study' ? ['#3b82f6', '#60a5fa'] : mode === 'meditation' ? ['#d946ef', '#e879f9'] : ['#10b981', '#34d399']
    });

    toast.success(`${currentMode.name} Session Complete! Mastery gained.`, { icon: '✨' });

    // Handle Backend XP Injection
    if (!user) return;
    
    try {
      const xpEarned = Math.floor(currentMode.duration / 60) * 10; // 10 XP per minute
      const userRef = doc(db, "users", user.uid);
      const snap = await getDoc(userRef);
      
      if (snap.exists()) {
        const currentXP = snap.data().xp || 0;
        const newTotalXP = currentXP + xpEarned;
        const newLevel = calculateLevel(newTotalXP);
        
        await updateDoc(userRef, {
          xp: newTotalXP,
          level: newLevel,
          "stats.focusSessionsCompleted": increment(1)
        });
      }
    } catch (err) {
      console.error("Failed to sync Focus XP", err);
    }
  };

  // SVG parameters
  const radius = 120;
  const stroke = 8;
  const normalizedRadius = radius - stroke * 2;
  const circumference = normalizedRadius * 2 * Math.PI;
  const strokeDashoffset = circumference - (progress / 100) * circumference;

  return (
    <div className="relative min-h-screen bg-ethereal-dark overflow-hidden flex flex-col md:pl-[240px]">
      {/* Dynamic Background Gradient */}
      <div 
        className={`absolute inset-0 bg-gradient-to-br ${currentMode.color} transition-colors duration-1000 ease-in-out opacity-20`} 
      />
      
      {/* Blurred glowing orb */}
      <div className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full blur-[120px] opacity-10 transition-colors duration-1000 pointer-events-none bg-current ${currentMode.ring}`} />

      <div className="relative z-10 flex-1 flex flex-col items-center justify-center p-6 space-y-12">
        
        {/* Header & Modes */}
        <div className="flex flex-col items-center gap-6">
           <h1 className="text-3xl font-serif text-white tracking-wide">Hyperfocus Hub</h1>
           
           <div className="flex bg-black/40 backdrop-blur-md p-1.5 rounded-2xl border border-white/5 shadow-2xl">
              {(Object.keys(MODES) as Mode[]).map((m) => (
                 <button
                   key={m}
                   onClick={() => switchMode(m)}
                   className={`flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-medium transition-all ${mode === m ? 'bg-white/10 text-white shadow-lg' : 'text-white/40 hover:text-white/80 hover:bg-white/5'}`}
                 >
                    {MODES[m].icon}
                    <span className="hidden sm:inline">{MODES[m].name}</span>
                 </button>
              ))}
           </div>
        </div>

        {/* The Timer Interface */}
        <div className="relative flex items-center justify-center">
           
           {/* SVG Ring */}
           <svg
             height={radius * 2}
             width={radius * 2}
             className="transform -rotate-90 drop-shadow-2xl"
           >
             {/* Background Ring */}
             <circle
               stroke="rgba(255,255,255,0.05)"
               fill="transparent"
               strokeWidth={stroke}
               r={normalizedRadius}
               cx={radius}
               cy={radius}
             />
             {/* Foreground Progress Ring */}
             <circle
               className={`${currentMode.ring} transition-all duration-1000 ease-out`}
               stroke="currentColor"
               fill="transparent"
               strokeWidth={stroke}
               strokeDasharray={circumference + ' ' + circumference}
               style={{ strokeDashoffset }}
               strokeLinecap="round"
               r={normalizedRadius}
               cx={radius}
               cy={radius}
             />
           </svg>

           {/* Time Display */}
           <div className="absolute flex flex-col items-center justify-center">
              <AnimatePresence mode="popLayout">
                 <motion.span 
                   key={timeLeft}
                   initial={{ y: 5, opacity: 0 }}
                   animate={{ y: 0, opacity: 1 }}
                   exit={{ y: -5, opacity: 0 }}
                   transition={{ duration: 0.2 }}
                   className={`text-6xl font-serif tracking-widest text-white drop-shadow-[0_0_15px_rgba(255,255,255,0.2)]`}
                 >
                    {formatTime(timeLeft)}
                 </motion.span>
              </AnimatePresence>
              <span className="text-white/40 text-sm mt-2 uppercase tracking-[0.2em]">{currentMode.name}</span>
           </div>
        </div>

        {/* Controls */}
        <div className="flex items-center gap-6">
           <button 
             onClick={toggleTimer}
             className={`w-20 h-20 rounded-full flex items-center justify-center border border-white/10 text-white transition-all shadow-xl hover:scale-105 active:scale-95 ${isActive ? 'bg-white/10' : `bg-white/5 hover:bg-white/10 hover:${currentMode.shadow}`}`}
           >
              {isActive ? <Pause className="w-8 h-8" /> : <Play className="w-8 h-8 ml-1" />}
           </button>
           
           <button 
             onClick={resetTimer}
             className="w-14 h-14 rounded-full flex items-center justify-center bg-transparent border border-white/5 text-white/40 hover:text-white hover:bg-white/5 transition-all active:scale-95"
           >
              <RotateCcw className="w-5 h-5" />
           </button>
        </div>

      </div>
    </div>
  );
}
