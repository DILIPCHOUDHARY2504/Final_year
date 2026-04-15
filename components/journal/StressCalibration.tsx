"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { saveCalibration } from "@/lib/adminData";
import { Check, Sparkles } from "lucide-react";
import toast from "react-hot-toast";

interface StressCalibrationProps {
  userId: string;
  entryId: string;
}

export function StressCalibration({ userId, entryId }: StressCalibrationProps) {
  const [stress, setStress] = useState<number | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const handleLevelClick = async (level: number) => {
    setStress(level);
    try {
      await saveCalibration(userId, entryId, level);
      setSubmitted(true);
      toast.success("Thank you for your honesty. It helps us grow.");
    } catch {
      toast.error("Calibration error.");
    }
  };

  if (submitted) {
    return (
      <motion.div 
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="glass-card p-8 text-center bg-green-500/5 border-green-500/20"
      >
        <div className="w-12 h-12 rounded-full bg-green-500/20 text-green-400 flex items-center justify-center mx-auto mb-4">
          <Check className="w-6 h-6" />
        </div>
        <h4 className="text-white font-serif text-lg">Input Calibrated</h4>
        <p className="text-ethereal-muted text-sm mt-1">Your real inner state has been logged for academic accuracy.</p>
      </motion.div>
    );
  }

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass-card p-8 bg-ethereal-primary/5 border-ethereal-primary/20"
    >
      <div className="flex items-center gap-2 mb-6 justify-center">
        <Sparkles className="w-4 h-4 text-ethereal-secondary" />
        <h3 className="text-sm font-medium text-white uppercase tracking-widest font-serif">Deep Logic Calibration</h3>
      </div>

      <p className="text-center text-white font-serif text-lg mb-8 leading-relaxed">
        Before we finalize, if you glance inward—on a scale of 1–10, <br/>
        <span className="text-ethereal-primary">how stressed did you actually feel</span> while writing this?
      </p>

      <div className="grid grid-cols-5 md:grid-cols-10 gap-2 mb-4">
        {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((num) => (
          <button
            key={num}
            onClick={() => handleLevelClick(num)}
            className={`h-12 rounded-xl flex items-center justify-center transition-all font-serif text-lg ${
              stress === num 
                ? "bg-ethereal-primary text-white scale-110 shadow-lg shadow-ethereal-primary/30" 
                : "bg-white/5 text-ethereal-muted hover:bg-white/10 hover:text-white"
            }`}
          >
            {num}
          </button>
        ))}
      </div>
      
      <div className="flex justify-between text-[10px] uppercase tracking-widest text-ethereal-muted font-medium mt-2 px-2">
        <span>Serene 🕊️</span>
        <span>Peak Pressure ⚡</span>
      </div>
    </motion.div>
  );
}
