"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { onAuthStateChanged } from "firebase/auth";
import { auth, db } from "@/lib/firebase";
import { collection, query, getDocs, doc, getDoc, orderBy, limit } from "firebase/firestore";
import { User as UserType, JournalEntry } from "@/lib/types";
import { MetricsChart } from "@/components/dashboard/MetricsChart";
import { RecentEntries } from "@/components/dashboard/RecentEntries";
import { Flame, Sparkles, Activity, Shield, Sun } from "lucide-react";

const LEVEL_THRESHOLDS = [
  { level: 1, title: "Awakened Spirit", xpRequired: 0, nextAt: 300 },
  { level: 2, title: "Quiet Observer", xpRequired: 300, nextAt: 700 },
  { level: 3, title: "Mindful Voyager", xpRequired: 700, nextAt: 1200 },
  { level: 4, title: "Serene Guardian", xpRequired: 1200, nextAt: 1800 },
  { level: 5, title: "Ethereal Master", xpRequired: 1800, nextAt: 1800 }, // Max level
];

export default function DashboardPage() {
  const [user, setUser] = useState<UserType | null>(null);
  const [entries, setEntries] = useState<JournalEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (fbUser) => {
      if (fbUser) {
        try {
          // Fetch user doc
          const userDoc = await getDoc(doc(db, "users", fbUser.uid));
          if (userDoc.exists()) setUser(userDoc.data() as UserType);

          // Fetch recent entries (last 14)
          const q = query(
            collection(db, `journals/${fbUser.uid}/entries`),
            orderBy("createdAt", "desc"),
            limit(14)
          );
          const snap = await getDocs(q);
          const loaded: JournalEntry[] = snap.docs.map(d => d.data() as JournalEntry);
          setEntries(loaded);
        } catch (error) {
          console.error("Error fetching dashboard:", error);
        }
      }
      setLoading(false);
    });
    return () => unsub();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-ethereal-dark pt-12 px-6 md:pl-[240px] flex items-center justify-center">
        <Sparkles className="w-8 h-8 text-ethereal-primary animate-pulse" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-ethereal-dark pt-24 px-6 md:pl-[240px] text-center text-white">
        Please sign in to view your Sanctuary.
      </div>
    );
  }

  const currentLvl = LEVEL_THRESHOLDS.find(l => l.level === (user.level || 1)) || LEVEL_THRESHOLDS[0];
  const currentXp = user.xp || 0;
  
  // Calculate progress percentage
  // E.g., if level 2 (300 to 700), and we have 500 XP. 500-300 = 200. Max is 700-300 = 400. Progress = 50%
  const xpIntoLevel = Math.max(0, currentXp - currentLvl.xpRequired);
  const xpNeededForLevel = currentLvl.nextAt - currentLvl.xpRequired;
  const progressPct = currentLvl.level === 5 ? 100 : Math.min(100, (xpIntoLevel / xpNeededForLevel) * 100);

  return (
    <div className="min-h-screen bg-ethereal-dark pt-12 px-6 pb-24 md:pl-[240px]">
      <div className="max-w-6xl mx-auto space-y-12">
        
        {/* HERO GAMEFICATION */}
        <motion.section 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-card p-8 md:p-12 border-t-2 border-t-ethereal-primary/40 relative overflow-hidden"
        >
          <div className="absolute top-0 right-0 w-64 h-64 bg-ethereal-primary/10 rounded-full blur-[100px]" />
          
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center relative z-10">
            {/* Title & Streak */}
            <div className="md:col-span-7">
              <h1 className="text-3xl md:text-5xl font-serif text-white mb-2">Welcome back, {user.displayName?.split(" ")[0] || "Traveler"}.</h1>
              <p className="text-ethereal-muted text-lg">Your sanctuary remains quiet and undisturbed.</p>

              <div className="mt-8 flex items-center gap-4">
                <div className={`flex items-center gap-2 px-4 py-2 rounded-full ${user.streak && user.streak > 0 ? 'bg-orange-500/10 border border-orange-500/20 text-orange-400' : 'bg-white/5 border border-white/10 text-ethereal-muted'}`}>
                  <Flame className={`w-5 h-5 ${user.streak && user.streak > 0 ? "animate-pulse" : "opacity-50"}`} />
                  <span className="font-medium text-sm">{user.streak || 0} Day Streak</span>
                </div>
                <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-ethereal-primary/10 border border-ethereal-primary/20 text-ethereal-primary">
                  <Sun className="w-5 h-5" />
                  <span className="font-medium text-sm">{currentXp} XP</span>
                </div>
              </div>
            </div>

            {/* Level & Progress bar */}
            <div className="md:col-span-5 bg-black/40 rounded-2xl p-6 border border-white/5">
              <div className="flex justify-between items-end mb-4">
                <div>
                  <h3 className="text-xs uppercase tracking-widest text-ethereal-muted mb-1">Current Level {currentLvl.level}</h3>
                  <h2 className="text-2xl font-serif text-white">{currentLvl.title}</h2>
                </div>
                <div className="text-right">
                  <span className="text-xs text-ethereal-muted">Next Rank</span>
                  <p className="text-xl text-white font-medium">{currentLvl.nextAt}</p>
                </div>
              </div>

              <div className="w-full h-2 bg-white/5 rounded-full overflow-hidden mt-4">
                <motion.div 
                  initial={{ width: 0 }}
                  animate={{ width: `${progressPct}%` }}
                  transition={{ duration: 1.5, ease: "easeOut" }}
                  className="h-full bg-gradient-to-r from-ethereal-primary to-pink-400 rounded-full relative"
                >
                  <div className="absolute top-0 right-0 w-8 h-full bg-white/30 blur-[2px]" />
                </motion.div>
              </div>
              <p className="text-right text-xs text-ethereal-muted mt-2">{xpNeededForLevel - xpIntoLevel} XP to go</p>
            </div>
          </div>
        </motion.section>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* ANALYTICS GRAPH */}
          <motion.section 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="lg:col-span-2 glass-card p-6 md:p-8 border border-white/5 flex flex-col"
          >
            <div className="flex items-center justify-between mb-8">
              <div>
                <h3 className="text-xl font-serif text-white flex items-center gap-3">
                  <Activity className="w-5 h-5 text-pink-400" /> Equilibrium Journey
                </h3>
                <p className="text-sm text-ethereal-muted mt-1">Stress (Pink) vs Emotion Intensity (Purple)</p>
              </div>
            </div>

            <MetricsChart entries={entries} />
          </motion.section>

          {/* QUICK LINKS / GOALS SIDEBAR */}
          <motion.section 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="space-y-6"
          >
            <div className="glass-card p-6 border border-white/5">
               <h3 className="text-lg font-serif text-white mb-4 flex items-center gap-2">
                <Shield className="w-4 h-4 text-ethereal-primary" /> Active Goal
               </h3>
               <p className="text-ethereal-muted text-sm leading-relaxed p-4 bg-white/5 rounded-xl border border-white/5">
                 {user.preferences?.journalGoal || "General mental wellbeing and daily tracking."}
               </p>
            </div>
            
            <div className="glass-card p-6 border border-white/5 bg-gradient-to-b from-transparent to-ethereal-primary/5">
               <p className="text-white/80 font-serif italic text-center mb-6">
                 &quot;Every time you return, you trace another path through the labyrinth of your mind.&quot;
               </p>
               <a href="/journal" className="w-full py-3 rounded-full bg-white/10 hover:bg-white/20 border border-white/10 text-white text-sm font-medium flex justify-center transition-colors glow-box text-center">
                 Write new Reflection
               </a>
            </div>
          </motion.section>

        </div>

        {/* PAST JOURNALS GRID */}
        <motion.section 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
        >
          <div className="flex items-center justify-between mb-8">
             <h3 className="text-2xl font-serif text-white">Recent Echoes</h3>
             <a href="#" className="text-sm text-ethereal-primary hover:text-white transition-colors uppercase tracking-widest">View All</a>
          </div>
          
          <RecentEntries entries={entries} />
        </motion.section>

      </div>
    </div>
  );
}
