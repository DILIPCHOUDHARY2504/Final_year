"use client";

import { useEffect, useState } from "react";
import { auth, db } from "@/lib/firebase";
import { doc, getDoc } from "firebase/firestore";
import { onAuthStateChanged } from "firebase/auth";
import { User } from "@/lib/types";
import { motion } from "framer-motion";
import { UserCircle, Zap, Shield, Flame, Target } from "lucide-react";
import { levelTitles } from "@/lib/xp";

import { useRouter } from "next/navigation";

export default function ProfilePage() {
  const [userData, setUserData] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        const docRef = doc(db, "users", firebaseUser.uid);
        const snap = await getDoc(docRef);
        if (snap.exists()) {
          setUserData(snap.data() as User);
        }
      } else {
        setUserData(null);
      }
      setLoading(false);
    });
    return () => unsub();
  }, []);

  const handleLogout = async () => {
    await auth.signOut();
    router.push("/");
  };

  if (loading) return null;
  if (!userData) return (
    <div className="min-h-screen bg-ethereal-dark md:pl-[240px] flex items-center justify-center">
      <p className="text-ethereal-muted">Please log in to view your profile.</p>
    </div>
  );

  return (
    <div className="min-h-screen bg-ethereal-dark pt-12 px-6 pb-24 md:pl-[240px]">
      <div className="max-w-4xl mx-auto space-y-12">
        <header className="flex items-end gap-6 mb-12">
          <div className="w-24 h-24 rounded-full bg-gradient-to-tr from-ethereal-primary to-ethereal-secondary p-1">
            <div className="w-full h-full bg-ethereal-dark rounded-full flex items-center justify-center overflow-hidden">
               {userData.avatar ? (
                 <>
                   {/* eslint-disable-next-line @next/next/no-img-element */}
                   <img src={userData.avatar} alt="Profile" className="w-full h-full object-cover" />
                 </>
               ) : (
                 <UserCircle className="w-12 h-12 text-ethereal-muted" />
               )}
            </div>
          </div>
          <div>
             <h1 className="text-4xl font-serif text-white">{userData.displayName}</h1>
             <p className="text-ethereal-muted capitalize mt-1">Status: {userData.role}</p>
          </div>
          <button 
            onClick={handleLogout}
            className="ml-auto px-4 py-2 rounded-full border border-red-500/30 bg-red-500/10 text-red-500 text-xs font-medium hover:bg-red-500 hover:text-white transition-all"
          >
            Logout
          </button>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="glass-card p-6 border-l-2 border-green-500/50">
             <div className="flex items-center gap-3 text-green-400 mb-2">
                 <Shield className="w-5 h-5" /> <span className="font-medium">Soul Level</span>
             </div>
             <p className="text-3xl font-serif text-white">{userData.level}</p>
             <p className="text-xs text-ethereal-muted mt-2">{levelTitles[userData.level] || "Ascended"}</p>
          </motion.div>

          <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.1 }} className="glass-card p-6 border-l-2 border-purple-500/50">
             <div className="flex items-center gap-3 text-purple-400 mb-2">
                 <Zap className="w-5 h-5" /> <span className="font-medium">Total Insight</span>
             </div>
             <p className="text-3xl font-serif text-white">{userData.xp} <span className="text-sm">XP</span></p>
          </motion.div>

          <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.2 }} className="glass-card p-6 border-l-2 border-orange-500/50">
             <div className="flex items-center gap-3 text-orange-400 mb-2">
                 <Flame className="w-5 h-5" /> <span className="font-medium">Current Streak</span>
             </div>
             <p className="text-3xl font-serif text-white">{userData.streak} <span className="text-sm">Days</span></p>
          </motion.div>
        </div>

        <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.3 }} className="glass-panel p-8">
           <h2 className="text-xl font-serif text-white mb-6 flex items-center gap-2">
              <Target className="w-5 h-5 text-ethereal-primary" /> Active Directives
           </h2>
           <div className="space-y-4">
               <div>
                  <label className="text-xs uppercase text-ethereal-muted tracking-wider">Algorithmic Goal</label>
                  <p className="font-medium text-white p-3 bg-white/5 rounded-xl mt-1">{userData.preferences?.journalGoal || "General wellbeing"}</p>
               </div>
               <div>
                  <label className="text-xs uppercase text-ethereal-muted tracking-wider">Account Creation</label>
                  <p className="font-medium text-white p-3 bg-white/5 rounded-xl mt-1">{new Date(userData.createdAt?.seconds * 1000 || Date.now()).toLocaleDateString()}</p>
               </div>
           </div>
        </motion.div>
      </div>
    </div>
  );
}
