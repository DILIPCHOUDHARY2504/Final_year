"use client";

import { useEffect, useState } from "react";
import { auth, db } from "@/lib/firebase";
import { doc, getDoc, updateDoc } from "firebase/firestore";
import { onAuthStateChanged, User } from "firebase/auth";
import { motion } from "framer-motion";
import { Settings as SettingsIcon, Save } from "lucide-react";
import toast from "react-hot-toast";

export default function SettingsPage() {
  const [user, setUser] = useState<User | null>(null);
  const [goal, setGoal] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        setUser(firebaseUser);
        const docRef = doc(db, "users", firebaseUser.uid);
        const snap = await getDoc(docRef);
        if (snap.exists() && snap.data().preferences?.journalGoal) {
          setGoal(snap.data().preferences.journalGoal);
        }
      }
    });
    return () => unsub();
  }, []);

  const handleSave = async () => {
    if (!user) return;
    setSaving(true);
    try {
      await updateDoc(doc(db, "users", user.uid), {
        "preferences.journalGoal": goal
      });
      toast.success("Settings saved successfully!");
    } catch {
      toast.error("Failed to save settings.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-ethereal-dark pt-12 px-6 pb-24 md:pl-[240px]">
      <div className="max-w-2xl mx-auto space-y-12">
        <header className="mb-12">
          <div className="flex items-center gap-3 text-ethereal-primary uppercase tracking-widest text-xs font-medium mb-2">
             <SettingsIcon className="w-4 h-4" />
             Configuration
          </div>
          <h1 className="text-4xl font-serif text-white">Sanctuary Settings</h1>
          <p className="text-ethereal-muted mt-2">Adjust your parameters to tune the Ethereal AI engine.</p>
        </header>

        <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="glass-card p-8">
           <div className="space-y-6">
              <div>
                 <label className="block text-sm font-medium text-white mb-2">Primary AI Directive (Journal Goal)</label>
                 <textarea 
                    value={goal}
                    onChange={e => setGoal(e.target.value)}
                    rows={4}
                    placeholder="e.g. 'I want to focus entirely on managing my exam stress and stop procrastinating'"
                    className="w-full bg-black/20 border border-ethereal-border rounded-xl px-4 py-3 text-ethereal-text placeholder:text-ethereal-muted focus:outline-none focus:border-ethereal-primary transition-all resize-none"
                 />
                 <p className="text-xs text-ethereal-muted mt-2">This instruction is passed directly into the AI pipeline when you submit a reflection.</p>
              </div>

              <button 
                 onClick={handleSave}
                 disabled={saving || !user}
                 className="flex items-center gap-2 px-6 py-3 rounded-xl bg-ethereal-primary/20 text-ethereal-primary font-medium hover:bg-ethereal-primary hover:text-ethereal-dark transition-colors disabled:opacity-50"
              >
                 <Save className="w-4 h-4" /> {saving ? "Aligning..." : "Commit Protocol"}
              </button>
           </div>
        </motion.div>
      </div>
    </div>
  );
}
