"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { doc, updateDoc, getDoc } from "firebase/firestore";
import { auth, db } from "@/lib/firebase";
import { onAuthStateChanged } from "firebase/auth";
import toast from "react-hot-toast";
import { UserPreferences, Role } from "@/lib/types";
import { ArrowRight, ArrowLeft, Check, BookHeart, Compass } from "lucide-react";

export default function OnboardingPage() {
  const router = useRouter();
  const [userId, setUserId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  
  // High-Level Path
  const [selectedRole, setSelectedRole] = useState<Role | null>(null);
  const [step, setStep] = useState(0);

  // Student Preferences
  const [motivation, setMotivation] = useState("Managing stress");
  const [frequency, setFrequency] = useState("Daily");
  const [time, setTime] = useState("20:00");

  // Mentor Preferences
  const [mName, setMName] = useState("");
  const [mAvatar, setMAvatar] = useState("");
  const [mAge, setMAge] = useState("");
  const [mGender, setMGender] = useState("");
  const [mQuals, setMQuals] = useState("");
  const [mTags, setMTags] = useState("");
  const [mBio, setMBio] = useState("");

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        setUserId(user.uid);
        // Pre-fill display name if available
        const snap = await getDoc(doc(db, "users", user.uid));
        if (snap.exists() && snap.data().displayName) {
          setMName(snap.data().displayName);
        }
      } else {
        router.push("/auth");
      }
    });
    return () => unsubscribe();
  }, [router]);

  const handleNext = () => setStep((s) => s + 1);
  const handlePrev = () => setStep((s) => s - 1);

  const startTrack = (role: Role) => {
    setSelectedRole(role);
    setStep(1);
  };

  const handleComplete = async () => {
    if (!userId || !selectedRole) return;
    
    try {
      setIsLoading(true);
      const userRef = doc(db, "users", userId);

      if (selectedRole === "student") {
        const preferences: UserPreferences = {
          journalGoal: motivation,
          motivation,
          frequency,
          reminderTime: time,
          anonymous: true,
          theme: "dark"
        };
        await updateDoc(userRef, {
          role: "student",
          preferences,
          onboardingComplete: true
        });
        toast.success("Welcome to your sanctuary");
        router.push("/dashboard");
      } else {
        // Mentor Track Completion
        if (!mName || !mBio) {
          toast.error("Please fill out required fields.");
          return;
        }

        const tagsArray = mTags.split(",").map(s => s.trim()).filter(Boolean);
        const qualsArray = mQuals.split(",").map(s => s.trim()).filter(Boolean);

        await updateDoc(userRef, {
          role: "mentor",
          displayName: mName,
          ...(mAvatar && { avatar: mAvatar }),
          mentorProfile: {
            age: mAge,
            gender: mGender,
            bio: mBio,
            tags: tagsArray.length > 0 ? tagsArray : ["General Guidance"],
            qualifications: qualsArray.length > 0 ? qualsArray : [],
            active: true,
            rating: 5,
            reviews: 0
          },
          onboardingComplete: true
        });

        toast.success("Mentor profile provisioned");
        router.push("/mentors");
      }
    } catch {
      toast.error("Failed to save profile.");
    } finally {
      setIsLoading(false);
    }
  };

  // Progress Bar
  const totalSteps = selectedRole === "student" ? 3 : 3;
  const progress = step === 0 ? 0 : (step / totalSteps) * 100;

  return (
    <div className="min-h-screen bg-ethereal-dark flex flex-col items-center justify-center p-6 relative">
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-ethereal-primary/10 rounded-full blur-[100px] pointer-events-none" />

      {/* Progress Bar */}
      {step > 0 && (
        <div className="absolute top-0 left-0 w-full h-1 bg-ethereal-border">
          <motion.div 
            className="h-full bg-ethereal-primary"
            initial={{ width: 0 }}
            animate={{ width: `${progress}%` }}
            transition={{ duration: 0.3 }}
          />
        </div>
      )}

      <div className="w-full max-w-2xl relative z-10 glass-card p-10 min-h-[450px] flex flex-col justify-center">
        
        <div className="flex-1">
          <AnimatePresence mode="wait">
            
            {/* STEP 0: THE FORK */}
            {step === 0 && (
               <motion.div key="step0" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, x: -50 }} className="flex flex-col items-center justify-center text-center py-8">
                  <h1 className="text-4xl font-serif text-white mb-2">Welcome to MindNest</h1>
                  <p className="text-ethereal-muted mb-12">How will you be using the platform?</p>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 w-full">
                     <button onClick={() => startTrack("student")} className="group p-8 rounded-2xl bg-white/5 border border-white/10 hover:border-ethereal-primary hover:bg-ethereal-primary/10 transition-all text-left">
                        <BookHeart className="w-10 h-10 text-ethereal-primary mb-4 group-hover:scale-110 transition-transform" />
                        <h2 className="text-2xl font-serif text-white mb-2">Student</h2>
                        <p className="text-sm text-ethereal-muted">I want to journal, connect, and improve my mental wellness tracking.</p>
                     </button>

                     <button onClick={() => startTrack("mentor")} className="group p-8 rounded-2xl bg-white/5 border border-white/10 hover:border-ethereal-secondary hover:bg-ethereal-secondary/10 transition-all text-left">
                        <Compass className="w-10 h-10 text-ethereal-secondary mb-4 group-hover:scale-110 transition-transform" />
                        <h2 className="text-2xl font-serif text-white mb-2">Mentor</h2>
                        <p className="text-sm text-ethereal-muted">I want to provide guidance, manage bookings, and elevate students.</p>
                     </button>
                  </div>
               </motion.div>
            )}

            {/* --- STUDENT TRACK --- */}
            {selectedRole === "student" && step === 1 && (
              <motion.div key="s1" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="flex flex-col h-full justify-center">
                <div className="mb-8">
                  <h2 className="text-sm text-ethereal-primary font-medium tracking-wider uppercase mb-2">Step 1 of 3</h2>
                  <h1 className="text-3xl font-serif text-white">What brings you to MindNest?</h1>
                </div>
                <div className="space-y-3">
                  {["Managing stress", "Emotional growth", "Exam pressure", "General wellbeing", "Personal reflection"].map((opt) => (
                    <button key={opt} onClick={() => setMotivation(opt)} className={`w-full text-left px-6 py-4 rounded-xl border transition-all ${motivation === opt ? "border-ethereal-primary bg-ethereal-primary/10 text-white" : "border-ethereal-border bg-white/5 text-ethereal-muted hover:border-ethereal-primary/50"}`}>
                      {opt}
                    </button>
                  ))}
                </div>
              </motion.div>
            )}

            {selectedRole === "student" && step === 2 && (
              <motion.div key="s2" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="flex flex-col h-full justify-center">
                <div className="mb-8">
                  <h2 className="text-sm text-ethereal-primary font-medium tracking-wider uppercase mb-2">Step 2 of 3</h2>
                  <h1 className="text-3xl font-serif text-white">How often do you plan to journal?</h1>
                </div>
                <div className="space-y-3">
                  {["Daily", "A few times a week", "Whenever I feel like it"].map((opt) => (
                    <button key={opt} onClick={() => setFrequency(opt)} className={`w-full text-left px-6 py-4 rounded-xl border transition-all ${frequency === opt ? "border-ethereal-primary bg-ethereal-primary/10 text-white" : "border-ethereal-border bg-white/5 text-ethereal-muted hover:border-ethereal-primary/50"}`}>
                      {opt}
                    </button>
                  ))}
                </div>
              </motion.div>
            )}

            {selectedRole === "student" && step === 3 && (
              <motion.div key="s3" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="flex flex-col h-full justify-center">
                <div className="mb-8">
                  <h2 className="text-sm text-ethereal-primary font-medium tracking-wider uppercase mb-2">Step 3 of 3</h2>
                  <h1 className="text-3xl font-serif text-white">When should we gently remind you?</h1>
                </div>
                <div className="flex items-center justify-center py-8">
                  <input type="time" value={time} onChange={(e) => setTime(e.target.value)} className="bg-black/30 border border-ethereal-primary/50 rounded-xl px-6 py-4 text-4xl font-serif text-white focus:outline-none focus:ring-2 focus:ring-ethereal-primary" />
                </div>
              </motion.div>
            )}


            {/* --- MENTOR TRACK --- */}
            {selectedRole === "mentor" && step === 1 && (
              <motion.div key="m1" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="flex flex-col h-full justify-center">
                <div className="mb-8">
                  <h2 className="text-sm text-ethereal-secondary font-medium tracking-wider uppercase mb-2">Step 1 of 3</h2>
                  <h1 className="text-3xl font-serif text-white">Mentor Identity</h1>
                </div>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm text-ethereal-muted mb-2">Display Name</label>
                    <input value={mName} onChange={e=>setMName(e.target.value)} required placeholder="Dr. John Doe / Counselor Smith" className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white focus:border-ethereal-secondary outline-none transition" />
                  </div>
                  <div>
                    <label className="block text-sm text-ethereal-muted mb-2">Avatar Image URL (Optional)</label>
                    <input value={mAvatar} onChange={e=>setMAvatar(e.target.value)} type="url" placeholder="https://..." className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white focus:border-ethereal-secondary outline-none transition" />
                  </div>
                  <div className="flex gap-4">
                    <div className="flex-1">
                      <label className="block text-sm text-ethereal-muted mb-2">Age</label>
                      <input value={mAge} onChange={e=>setMAge(e.target.value)} type="number" placeholder="35" className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white focus:border-ethereal-secondary outline-none transition" />
                    </div>
                    <div className="flex-1">
                      <label className="block text-sm text-ethereal-muted mb-2">Gender</label>
                      <input value={mGender} onChange={e=>setMGender(e.target.value)} placeholder="Pronouns / Identity" className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white focus:border-ethereal-secondary outline-none transition" />
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {selectedRole === "mentor" && step === 2 && (
              <motion.div key="m2" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="flex flex-col h-full justify-center">
                <div className="mb-8">
                  <h2 className="text-sm text-ethereal-secondary font-medium tracking-wider uppercase mb-2">Step 2 of 3</h2>
                  <h1 className="text-3xl font-serif text-white">Expertise Parameters</h1>
                </div>
                <div className="space-y-6">
                  <div>
                    <label className="block text-sm text-ethereal-muted mb-2">Qualifications (Comma separated)</label>
                    <input value={mQuals} onChange={e=>setMQuals(e.target.value)} placeholder="PhD Clinical Psychology, M.S. Counseling" className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white focus:border-ethereal-secondary outline-none transition" />
                  </div>
                  <div>
                    <label className="block text-sm text-ethereal-muted mb-2">Specialization Tags (Comma separated)</label>
                    <input value={mTags} onChange={e=>setMTags(e.target.value)} placeholder="Anxiety, Pre-Med, Career Planning" className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white focus:border-ethereal-secondary outline-none transition" />
                  </div>
                </div>
              </motion.div>
            )}

            {selectedRole === "mentor" && step === 3 && (
              <motion.div key="m3" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="flex flex-col h-full justify-center">
                <div className="mb-8">
                  <h2 className="text-sm text-ethereal-secondary font-medium tracking-wider uppercase mb-2">Step 3 of 3</h2>
                  <h1 className="text-3xl font-serif text-white">Your Public Narrative</h1>
                </div>
                <div>
                  <label className="block text-sm text-ethereal-muted mb-2">Biography</label>
                  <textarea value={mBio} onChange={e=>setMBio(e.target.value)} required rows={6} placeholder="Introduce yourself to the students. Let them know how you operate..." className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white focus:border-ethereal-secondary outline-none transition resize-none" />
                </div>
              </motion.div>
            )}

          </AnimatePresence>
        </div>

        {/* Global Navigation Controls */}
        {step > 0 && (
          <div className="mt-8 flex items-center justify-between pt-6 border-t border-ethereal-border">
            <button onClick={handlePrev} className={`px-4 py-2 flex items-center gap-2 text-ethereal-muted hover:text-white transition-colors`}>
              <ArrowLeft className="w-4 h-4" /> Back
            </button>
            
            {step < totalSteps ? (
              <button disabled={selectedRole === 'mentor' && step === 1 && !mName} onClick={handleNext} className={`px-6 py-2 rounded-full font-medium flex items-center gap-2 transition-transform ${selectedRole === 'student' ? 'bg-white text-ethereal-dark hover:scale-105' : 'bg-ethereal-secondary text-ethereal-dark hover:scale-105'} disabled:opacity-50 disabled:scale-100`}>
                Next <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <button disabled={isLoading || (selectedRole === 'mentor' && (!mBio || !mName))} onClick={handleComplete} className={`px-8 py-2 rounded-full font-bold flex items-center gap-2 hover:scale-105 transition-transform disabled:opacity-50 disabled:scale-100 ${selectedRole === 'student' ? 'bg-gradient-to-r from-ethereal-primary to-ethereal-secondary text-ethereal-dark' : 'bg-gradient-to-r from-ethereal-secondary to-yellow-400 text-ethereal-dark'}`}>
                {isLoading ? "Validating..." : selectedRole === "student" ? "Enter Sanctuary" : "Activate Dashboard"}
                {!isLoading && <Check className="w-4 h-4" />}
              </button>
            )}
          </div>
        )}

      </div>
    </div>
  );
}
