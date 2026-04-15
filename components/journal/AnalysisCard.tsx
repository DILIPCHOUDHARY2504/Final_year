"use client";

import { motion, Variants } from "framer-motion";
import { Analysis } from "@/lib/types";
import { Sparkles, BrainCircuit, Heart, Activity, ArrowRight } from "lucide-react";

interface AnalysisCardProps {
  analysis: Analysis;
}

export function AnalysisCard({ analysis }: AnalysisCardProps) {
  
  const containerVariants: Variants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.1 }
    }
  };

  const itemVariants: Variants = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: "easeOut" } }
  };

  return (
    <motion.div 
      variants={containerVariants}
      initial="hidden"
      animate="show"
      className="w-full max-w-4xl mx-auto mt-12 grid grid-cols-1 md:grid-cols-2 gap-6 pb-24"
    >
      
      {/* Emotion Card */}
      <motion.div variants={itemVariants} className="glass-card p-6 border-b-4 border-b-ethereal-primary/50 relative overflow-hidden group">
        <div className="absolute -right-6 -top-6 w-32 h-32 bg-ethereal-primary/10 rounded-full blur-2xl group-hover:bg-ethereal-primary/20 transition-colors" />
        <div className="flex justify-between items-start mb-6 relative z-10">
          <div>
            <h3 className="text-xs uppercase tracking-widest text-ethereal-muted mb-1 flex items-center gap-2">
              <Heart className="w-3 h-3 text-pink-400" />
              Predominant Emotion
            </h3>
            <h2 className="text-3xl font-serif text-white capitalize">{analysis.emotion_primary}</h2>
            {analysis.emotion_secondary && analysis.emotion_secondary.length > 0 && (
              <p className="text-sm text-ethereal-muted mt-2 capitalize">
                Mixed with: {analysis.emotion_secondary.join(", ")}
              </p>
            )}
          </div>
        </div>

        <div className="relative z-10 mt-6">
          <div className="flex justify-between text-xs text-ethereal-muted mb-2">
            <span>Emotion Intensity</span>
            <span>{analysis.emotion_intensity}/10</span>
          </div>
          <div className="w-full h-1.5 bg-black/40 rounded-full overflow-hidden">
            <motion.div 
              initial={{ width: 0 }}
              animate={{ width: `${(analysis.emotion_intensity / 10) * 100}%` }}
              transition={{ delay: 0.5, duration: 1 }}
              className="h-full bg-gradient-to-r from-pink-400 to-ethereal-primary rounded-full"
            />
          </div>
        </div>
      </motion.div>

      {/* Stress & Balance Card */}
      <motion.div variants={itemVariants} className="glass-card p-6 border-b-4 border-b-red-500/30">
        <div className="flex justify-between items-start mb-6">
          <div>
            <h3 className="text-xs uppercase tracking-widest text-ethereal-muted mb-1 flex items-center gap-2">
              <Activity className="w-3 h-3 text-red-400" />
              Internal Equilibrium
            </h3>
            <h2 className="text-2xl font-serif text-white capitalize">{analysis.stress_type} Stress</h2>
          </div>
        </div>

        <div className="mt-8">
          <div className="flex justify-between text-xs text-ethereal-muted mb-2">
            <span>Stress Level</span>
            <span>{analysis.stress_level}/10</span>
          </div>
          <div className="w-full h-1.5 bg-black/40 rounded-full overflow-hidden">
            <motion.div 
              initial={{ width: 0 }}
              animate={{ width: `${(analysis.stress_level / 10) * 100}%` }}
              transition={{ delay: 0.6, duration: 1 }}
              className="h-full bg-gradient-to-r from-orange-400 to-red-500 rounded-full"
            />
          </div>
        </div>
      </motion.div>

      {/* Soul Insight Engine (Summary) */}
      <motion.div variants={itemVariants} className="glass-card p-8 md:col-span-2 relative overflow-hidden glow-box border border-ethereal-primary/20">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-8 h-8 rounded-full bg-white/5 border border-white/10 flex items-center justify-center">
            <Sparkles className="w-4 h-4 text-ethereal-secondary" />
          </div>
          <h3 className="text-xs uppercase tracking-widest text-ethereal-secondary font-medium">Ethereal Insight</h3>
        </div>
        
        <p className="text-xl md:text-2xl font-serif text-white leading-relaxed italic opacity-90 content-center">
          &quot;{analysis.summary}&quot;
        </p>

        {analysis.cognitive_patterns && analysis.cognitive_patterns.length > 0 && (
          <div className="flex flex-wrap gap-2 mt-6 pt-6 border-t border-white/5">
            {analysis.cognitive_patterns.map(pattern => (
              <span key={pattern} className="px-3 py-1 rounded-full bg-white/5 border border-white/10 text-xs text-ethereal-muted">
                #{pattern.replace("_", " ")}
              </span>
            ))}
          </div>
        )}
      </motion.div>

      {/* Growth Signal */}
      <motion.div variants={itemVariants} className="glass-card md:col-span-2 p-6 flex items-center justify-between group overflow-hidden relative border-l-4 border-l-green-400/50">
        <div className="absolute inset-0 bg-gradient-to-r from-green-500/10 to-transparent pointer-events-none" />
        <div className="relative z-10 flex gap-4 items-center">
          <div className="w-10 h-10 rounded-full bg-green-500/20 text-green-400 flex items-center justify-center shrink-0">
            <BrainCircuit className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm font-medium text-white mb-1">Notice This Growth</h3>
            <p className="text-ethereal-muted text-sm">{analysis.growth_signal}</p>
          </div>
        </div>
      </motion.div>

      {/* Follow-up Question */}
      <motion.div variants={itemVariants} className="glass-card md:col-span-2 p-8 bg-ethereal-primary/5 border border-ethereal-primary/20 text-center">
        <h3 className="text-sm text-ethereal-primary font-medium mb-4 uppercase tracking-widest font-serif">Gentle Reflection</h3>
        <p className="text-xl text-white font-serif">{analysis.followup_question}</p>
        
        <button className="mt-8 px-6 py-3 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 text-white text-sm flex items-center gap-2 mx-auto transition-colors">
          Continue Journaling <ArrowRight className="w-4 h-4" />
        </button>
      </motion.div>

    </motion.div>
  );
}
