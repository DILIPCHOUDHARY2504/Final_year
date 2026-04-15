"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { signInWithGoogle, createAccountWithEmail, signInWithEmail } from "@/lib/auth";
import { doc, updateDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { GraduationCap, BookOpen, LogIn, Mail } from "lucide-react";
import toast from "react-hot-toast";

export default function AuthPage() {
  const router = useRouter();
  const [isSignIn, setIsSignIn] = useState(true);
  const [step, setStep] = useState<"auth" | "role">("auth");
  const [userId, setUserId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleGoogleSignIn = async () => {
    try {
      setIsLoading(true);
      const { isNewUser, user, userData } = await signInWithGoogle();
      
      if (isNewUser) {
        setUserId(user.uid);
        setStep("role");
      } else {
        if (!userData?.onboardingComplete) {
          router.push("/onboarding");
        } else {
          router.push("/dashboard");
        }
      }
    } catch {
      toast.error("Failed to sign in. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleEmailAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      toast.error("Please enter email and password");
      return;
    }
    
    try {
      setIsLoading(true);
      if (isSignIn) {
        const { isNewUser, user, userData } = await signInWithEmail(email, password);
        if (isNewUser) {
          setUserId(user.uid);
          setStep("role");
        } else {
          if (!userData?.onboardingComplete) {
            router.push("/onboarding");
          } else {
            router.push("/dashboard");
          }
        }
      } else {
        const { user } = await createAccountWithEmail(email, password);
        setUserId(user.uid);
        setStep("role");
      }
    } catch (error) {
      toast.error((error as Error)?.message || "Failed to authenticate");
    } finally {
      setIsLoading(false);
    }
  };

  const handleRoleSelection = async (role: "student" | "mentor") => {
    if (!userId) return;
    try {
      setIsLoading(true);
      await updateDoc(doc(db, "users", userId), { role });
      router.push("/onboarding");
    } catch {
      toast.error("Could not save role.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-ethereal-dark flex items-center justify-center p-6 relative overflow-hidden">
      {/* Background glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-ethereal-primary/10 rounded-full blur-[100px] pointer-events-none" />

      <AnimatePresence mode="wait">
        {step === "auth" ? (
          <motion.div
            key="auth"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="glass-card p-10 w-full max-w-md relative z-10"
          >
            <div className="text-center mb-8">
              <div className="w-12 h-12 rounded-full bg-ethereal-primary/20 flex items-center justify-center text-ethereal-primary mx-auto mb-4">
                <span className="text-2xl font-serif font-bold">M</span>
              </div>
              <h1 className="text-2xl font-serif font-semibold text-white mb-2">
                {isSignIn ? "Welcome back" : "Begin your journey"}
              </h1>
              <p className="text-ethereal-muted text-sm">
                Enter the sanctuary of your mind.
              </p>
            </div>

            <div className="space-y-4">
              <button
                onClick={handleGoogleSignIn}
                disabled={isLoading}
                className="w-full py-3.5 px-4 rounded-xl flex items-center justify-center gap-3 bg-white text-gray-900 hover:bg-gray-100 font-medium transition-colors disabled:opacity-50"
              >
                <LogIn className="w-5 h-5 text-blue-500" />
                Continue with Google
              </button>

              <div className="flex items-center gap-4 py-2">
                <div className="flex-1 h-px bg-ethereal-border" />
                <span className="text-xs text-ethereal-muted uppercase tracking-wider">or</span>
                <div className="flex-1 h-px bg-ethereal-border" />
              </div>

              {/* Actual Email/Pass form */}
              <form onSubmit={handleEmailAuth} className="space-y-4">
                <div>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Email address"
                    className="w-full bg-black/20 border border-ethereal-border rounded-xl px-4 py-3 text-ethereal-text placeholder:text-ethereal-muted focus:outline-none focus:border-ethereal-primary focus:ring-1 focus:ring-ethereal-primary transition-all"
                  />
                </div>
                <div>
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Password"
                    className="w-full bg-black/20 border border-ethereal-border rounded-xl px-4 py-3 text-ethereal-text placeholder:text-ethereal-muted focus:outline-none focus:border-ethereal-primary focus:ring-1 focus:ring-ethereal-primary transition-all"
                  />
                </div>
                <button 
                  disabled={isLoading}
                  type="submit"
                  className="w-full py-3.5 px-4 rounded-xl flex items-center justify-center gap-2 bg-gradient-to-r from-ethereal-primary to-ethereal-secondary text-ethereal-dark font-bold hover:scale-[1.02] transition-transform active:scale-95 disabled:opacity-50 disabled:scale-100"
                >
                  <Mail className="w-4 h-4" />
                  {isSignIn ? "Sign In" : "Sign Up"}
                </button>
              </form>
            </div>

            <p className="text-center text-sm text-ethereal-muted mt-8">
              {isSignIn ? "Don't have an account?" : "Already have an account?"}{" "}
              <button
                onClick={() => setIsSignIn(!isSignIn)}
                className="text-ethereal-primary font-medium hover:underline"
              >
                {isSignIn ? "Sign up" : "Sign in"}
              </button>
            </p>
          </motion.div>
        ) : (
          <motion.div
            key="role"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="glass-card p-10 w-full max-w-lg relative z-10"
          >
            <div className="text-center mb-8">
              <h1 className="text-2xl font-serif font-semibold text-white mb-2">
                Who stands before the sanctuary?
              </h1>
              <p className="text-ethereal-muted text-sm">
                Choose your path in MindNest.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <button
                onClick={() => handleRoleSelection("student")}
                disabled={isLoading}
                className="flex flex-col items-center gap-4 p-6 rounded-2xl border border-ethereal-border bg-white/5 hover:bg-ethereal-primary/10 hover:border-ethereal-primary/50 transition-all group disabled:opacity-50"
              >
                <div className="w-16 h-16 rounded-full bg-ethereal-primary/20 flex items-center justify-center text-ethereal-primary group-hover:scale-110 transition-transform">
                  <BookOpen className="w-8 h-8" />
                </div>
                <div className="text-center">
                  <h3 className="font-medium text-white text-lg">A Student</h3>
                  <p className="text-xs text-ethereal-muted mt-1">Seeking clarity and growth</p>
                </div>
              </button>

              <button
                onClick={() => handleRoleSelection("mentor")}
                disabled={isLoading}
                className="flex flex-col items-center gap-4 p-6 rounded-2xl border border-ethereal-border bg-white/5 hover:bg-ethereal-secondary/10 hover:border-ethereal-secondary/50 transition-all group disabled:opacity-50"
              >
                <div className="w-16 h-16 rounded-full bg-ethereal-secondary/20 flex items-center justify-center text-ethereal-secondary group-hover:scale-110 transition-transform">
                  <GraduationCap className="w-8 h-8" />
                </div>
                <div className="text-center">
                  <h3 className="font-medium text-white text-lg">A Mentor</h3>
                  <p className="text-xs text-ethereal-muted mt-1">Offering guidance and peace</p>
                </div>
              </button>
            </div>
            
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
