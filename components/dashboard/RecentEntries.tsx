"use client";

import { JournalEntry } from "@/lib/types";
import { Heart, Activity, Calendar, X } from "lucide-react";
import { format } from "date-fns";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

export function RecentEntries({ entries }: { entries: JournalEntry[] }) {
  const [selectedEntry, setSelectedEntry] = useState<JournalEntry | null>(null);

  if (entries.length === 0) {
    return <p className="text-ethereal-muted">Your canvas is blank. Time to write your first reflection.</p>;
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {entries.map((entry, idx) => {
        const d = entry.createdAt?.toDate ? entry.createdAt.toDate() : new Date((entry.createdAt as unknown) as string | number);
        const dateStr = d ? format(d, "MMM dd, yyyy") : "Unknown Date";

        return (
          <div 
            key={idx} 
            onClick={() => setSelectedEntry(entry)}
            className="glass-card p-6 flex flex-col group hover:glow-box transition-all cursor-pointer"
          >
            <div className="flex justify-between items-center mb-4 text-xs text-ethereal-muted">
              <span className="flex items-center gap-1.5"><Calendar className="w-3 h-3" /> {dateStr}</span>
              <span>{entry.wordCount} words</span>
            </div>

            <div className="flex gap-2 mb-4">
              {entry.analysis?.emotion_primary && (
                <span className="px-2.5 py-1 rounded-md bg-pink-500/10 text-pink-400 text-xs flex items-center gap-1 capitalize">
                  <Heart className="w-3 h-3" /> {entry.analysis.emotion_primary}
                </span>
              )}
              {entry.analysis?.stress_type && entry.analysis.stress_type !== 'none' && (
                <span className="px-2.5 py-1 rounded-md bg-red-500/10 text-red-400 text-xs flex items-center gap-1 capitalize">
                  <Activity className="w-3 h-3" /> {entry.analysis.stress_type}
                </span>
              )}
            </div>

            <p className="text-white/80 font-serif text-sm line-clamp-3 mb-4 flex-grow opacity-80 group-hover:opacity-100 transition-opacity">
              &quot;{entry.text}&quot;
            </p>

            {entry.analysis?.summary && (
              <div className="pt-4 border-t border-white/5 mt-auto">
                <p className="text-xs text-ethereal-primary/80 italic line-clamp-1">
                  ✨ {entry.analysis.summary}
                </p>
              </div>
            )}
          </div>
        );
      })}
      
      <AnimatePresence>
        {selectedEntry && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
            onClick={() => setSelectedEntry(null)}
          >
            <motion.div 
              initial={{ scale: 0.95, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 20 }}
              onClick={(e) => e.stopPropagation()}
              className="glass-panel max-w-2xl w-full max-h-[85vh] overflow-y-auto p-8 relative border-t-2 border-t-ethereal-primary/40 glow-box"
            >
              <button 
                onClick={() => setSelectedEntry(null)}
                className="absolute top-6 right-6 w-8 h-8 rounded-full bg-white/5 flex items-center justify-center hover:bg-white/10 transition-colors text-white"
              >
                <X className="w-4 h-4" />
              </button>

              <div className="flex gap-3 items-center mb-6">
                <span className="px-3 py-1.5 rounded-full bg-ethereal-primary/10 text-ethereal-primary text-xs font-medium capitalize">
                  {selectedEntry.analysis?.emotion_primary || "Reflection"}
                </span>
                <span className="text-sm text-ethereal-muted flex items-center gap-2">
                  <Calendar className="w-4 h-4" />
                  {selectedEntry.createdAt?.toDate ? format(selectedEntry.createdAt.toDate(), "MMMM dd, yyyy") : "Unknown Date"}
                </span>
              </div>

              <div className="prose prose-invert prose-p:leading-relaxed prose-p:font-serif max-w-none mb-8">
                <p className="text-lg opacity-90">{selectedEntry.text}</p>
              </div>

              {selectedEntry.analysis && (
                <div className="bg-white/5 rounded-2xl p-6 border border-white/10">
                  <h4 className="text-xs uppercase tracking-widest text-ethereal-primary mb-3">Ethereal Insight</h4>
                  <p className="text-white/80 font-serif italic leading-relaxed">
                    &quot;{selectedEntry.analysis.summary}&quot;
                  </p>
                  
                  {selectedEntry.analysis.cognitive_patterns && selectedEntry.analysis.cognitive_patterns.length > 0 && (
                    <div className="flex flex-wrap gap-2 mt-4 pt-4 border-t border-white/5">
                      {selectedEntry.analysis.cognitive_patterns.map(pattern => (
                        <span key={pattern} className="px-3 py-1 rounded-full bg-white/5 text-xs text-ethereal-muted border border-white/5">
                          #{pattern.replace("_", " ")}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
