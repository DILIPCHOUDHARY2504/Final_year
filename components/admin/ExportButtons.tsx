/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { DownloadCloud, FileJson } from "lucide-react";
import { exportCSV, exportSummaryJSON, hashUserId } from "@/lib/adminData";
import toast from "react-hot-toast";
import { useState } from "react";

export function ExportButtons({ entries, ratings, totalUsers }: { entries: any[], ratings: any, totalUsers: number }) {
  const [loading, setLoading] = useState(false);

  const handleExportCSV = async () => {
    setLoading(true);
    toast.loading("Compiling CSV...", { id: "csv" });
    try {
      const header = "entry_id,date,user_id_hashed,word_count,gemini_emotion,gemini_stress,gemini_latency,gemini_valid,grok_emotion,grok_stress,grok_latency,grok_valid,llama_emotion,llama_stress,llama_latency,llama_valid,emotions_match,gemini_specificity,grok_specificity,llama_specificity,gemini_tokens,grok_tokens,llama_tokens\n";
      
      const rows = await Promise.all(entries.map(async e => {
         const uidHash = await hashUserId(e.userId);
         const date = new Date(e.createdAt?.seconds * 1000).toISOString();
         
         const gE = e.research?.gemini?.analysis?.emotion_primary || "NA";
         const gS = e.research?.gemini?.analysis?.stress_level || 0;
         const gL = e.research?.gemini?.latency_ms || 0;
         const gV = e.research?.gemini?.valid_json ? 1 : 0;
         const gT = e.research?.gemini?.output_tokens ?? "";
         
         const grE = e.research?.grok?.analysis?.emotion_primary || "NA";
         const grS = e.research?.grok?.analysis?.stress_level || 0;
         const grL = e.research?.grok?.latency_ms || 0;
         const grV = e.research?.grok?.valid_json ? 1 : 0;
         const grT = e.research?.grok?.output_tokens ?? "";
         
         const lE = e.research?.llama?.analysis?.emotion_primary || "NA";
         const lS = e.research?.llama?.analysis?.stress_level || 0;
         const lL = e.research?.llama?.latency_ms || 0;
         const lV = e.research?.llama?.valid_json ? 1 : 0;
         const lT = e.research?.llama?.output_tokens ?? "";

         const set = new Set([gE.toLowerCase(), grE.toLowerCase(), lE.toLowerCase()]);
         const match = set.size === 1 ? "ALL" : set.size === 2 ? "PARTIAL" : "NONE";

         const rG = ratings[e.id]?.gemini_specificity || 0;
         const rGr = ratings[e.id]?.grok_specificity || 0;
         const rL = ratings[e.id]?.llama_specificity || 0;

         return `${e.id},${date},${uidHash},${e.wordCount},${gE},${gS},${gL},${gV},${grE},${grS},${grL},${grV},${lE},${lS},${lL},${lV},${match},${rG},${rGr},${rL},${gT},${grT},${lT}`;
      }));

      exportCSV(header + rows.join('\n'), `mindnest_research_${Date.now()}.csv`);
      toast.success("CSV Downloaded!", { id: "csv" });
    } catch {
      toast.error("Failed export", { id: "csv" });
    } finally {
      setLoading(false);
    }
  };

  const handleExportJSON = () => {
    try {
      const getAvgLatency = (key: string) => {
         const lats = entries.map(e => e.research?.[key]?.latency_ms || 0);
         return Math.round(lats.reduce((a,b)=>a+b,0)/(lats.length||1));
      };
      const getValid = (key: string) => {
         const count = entries.filter(e => e.research?.[key]?.valid_json).length;
         return Math.round((count/(entries.length||1))*100);
      };
      const getSpec = (key: string) => {
         const vals = Object.values(ratings).map(r => (r as any)[key]).filter(Boolean);
         return vals.length ? (vals.reduce((a,b)=>a+b,0)/vals.length).toFixed(1) : 0;
      };

      let allCount = 0, twoCount = 0, noCount = 0;
      entries.forEach(e => {
         const g = e.research?.gemini?.analysis?.emotion_primary || "NA";
         const gr = e.research?.grok?.analysis?.emotion_primary || "NA";
         const l = e.research?.llama?.analysis?.emotion_primary || "NA";
         const s = new Set([g.toLowerCase(), gr.toLowerCase(), l.toLowerCase()]);
         if(s.size === 1) allCount++;
         else if(s.size === 2) twoCount++;
         else noCount++;
      });

      const payload = {
         total_entries: entries.length,
         total_users: totalUsers,
         collection_period: {
           start: new Date(Math.min(...entries.map(e => e.createdAt?.seconds*1000||Date.now()))).toISOString(),
           end: new Date().toISOString()
         },
         models: {
           gemini: { avg_latency: getAvgLatency('gemini'), validity_rate: getValid('gemini'), avg_specificity: getSpec('gemini_specificity') },
           grok: { avg_latency: getAvgLatency('grok'), validity_rate: getValid('grok'), avg_specificity: getSpec('grok_specificity') },
           llama: { avg_latency: getAvgLatency('llama'), validity_rate: getValid('llama'), avg_specificity: getSpec('llama_specificity') }
         },
         emotion_agreement: {
           all_three_percent: entries.length ? Math.round((allCount/entries.length)*100) : 0,
           at_least_two_percent: entries.length ? Math.round((twoCount/entries.length)*100) : 0,
           none_percent: entries.length ? Math.round((noCount/entries.length)*100) : 0
         }
      };

      exportSummaryJSON(payload, `mindnest_summary_${Date.now()}.json`);
      toast.success("JSON Generated");
    } catch {
      toast.error("JSON Export failed");
    }
  };

  return (
    <div className="glass-card p-6 flex flex-col space-y-6">
      <h2 className="text-xl font-serif text-white">Export data for paper</h2>
      
      <div className="flex gap-4">
         <button onClick={handleExportCSV} disabled={loading} className="px-6 py-3 rounded-xl bg-gradient-to-r from-[#7C6FF7]/20 to-[#F0997B]/20 border border-[#7C6FF7]/50 text-white font-medium flex items-center gap-2 hover:bg-white/10 transition disabled:opacity-50">
            <DownloadCloud className="w-5 h-5"/>
            Export comparison CSV
         </button>
         
         <button onClick={handleExportJSON} disabled={loading} className="px-6 py-3 rounded-xl bg-gradient-to-r from-[#5DCAA5]/20 to-ethereal-primary/20 border border-[#5DCAA5]/50 text-white font-medium flex items-center gap-2 hover:bg-white/10 transition disabled:opacity-50">
            <FileJson className="w-5 h-5"/>
            Export summary JSON
         </button>
      </div>
    </div>
  );
}
