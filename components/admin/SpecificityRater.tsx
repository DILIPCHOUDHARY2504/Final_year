/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable react/no-unescaped-entities */
"use client";

import { useState } from "react";
import { saveRating, AdminRating } from "@/lib/adminData";
import { Star, ChevronLeft, ChevronRight } from "lucide-react";
import toast from "react-hot-toast";

export function SpecificityRater({ entries, ratings, setRatings }: { entries: any[], ratings: Record<string, AdminRating>, setRatings?: (r: any) => void }) {
  const [page, setPage] = useState(0);
  const itemsPerPage = 10;
  // Local state to instantly update stars before a refresh
  const [localRatings, setLocalRatings] = useState<Record<string, AdminRating>>(ratings);

  const handleRate = async (entryId: string, model: "gemini" | "grok" | "llama", stars: number, metric: "specificity" | "hallucination") => {
    try {
      const ratingKey = `${model}_${metric}` as keyof AdminRating;
      const updatedRating = {
        ...localRatings[entryId],
        id: entryId,
        [ratingKey]: stars
      } as AdminRating;
      
      setLocalRatings(prev => ({
        ...prev,
        [entryId]: updatedRating
      }));
      setRatings?.((prev: any) => ({
        ...prev,
        [entryId]: updatedRating
      }));
      await saveRating(entryId, model, stars, metric);
      toast.success(`Saved ${stars}★ ${metric}`, { id: `rate-${entryId}-${model}-${metric}` });
    } catch {
      toast.error("Failed to save rating");
    }
  };

  const StarRow = ({ entryId, model, currentStars, color, metric }: any) => {
    return (
      <div className="flex flex-col gap-1">
        <span className="text-[9px] uppercase tracking-tighter text-ethereal-muted font-bold">{metric}</span>
        <div className="flex gap-0.5">
          {[1,2,3,4,5].map(n => (
            <button key={n} onClick={() => handleRate(entryId, model, n, metric)} className={`transition transform active:scale-90 focus:outline-none`} title={`Rate ${metric} ${n}`}>
               <Star className={`w-3.5 h-3.5 ${n <= (currentStars || 0) ? '' : 'text-white/10'}`} style={{ color: n <= (currentStars || 0) ? color : undefined, fill: n <= (currentStars || 0) ? color : 'none' }} />
            </button>
          ))}
        </div>
      </div>
    );
  };

  const getAvg = (modelKey: string) => {
    const vals = Object.values(localRatings).map(r => (r as any)[modelKey]).filter(Boolean);
    if (!vals.length) return "0.0";
    return (vals.reduce((a,b)=>a+b, 0) / vals.length).toFixed(1);
  };

  const paginated = entries.slice().sort((a,b)=> (b.createdAt?.seconds||0) - (a.createdAt?.seconds||0)).slice(page*itemsPerPage, (page+1)*itemsPerPage);

  if (!entries || entries.length === 0) return null;

  return (
    <div className="glass-card p-6 flex flex-col space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div>
          <h2 className="text-2xl font-serif text-white tracking-tight">Triggers & Hallucination Matrix</h2>
          <p className="text-sm text-ethereal-muted mt-1 underline decoration-ethereal-primary/30 underline-offset-4">Metric 8: Safety Critical Hallucination Detection — Strong Novel Metric</p>
        </div>
        
        <div className="flex flex-wrap gap-6 text-sm font-mono p-4 bg-white/5 rounded-2xl border border-white/5">
           <div className="flex flex-col border-l-2 border-[#7C6FF7] pl-3"><span className="text-[#7C6FF7] text-[10px] uppercase font-bold">Gemini Avg</span><span className="text-white text-lg font-serif">{getAvg('gemini_specificity')}/5</span></div>
           <div className="flex flex-col border-l-2 border-[#F0997B] pl-3"><span className="text-[#F0997B] text-[10px] uppercase font-bold">GPT-OSS Avg</span><span className="text-white text-lg font-serif">{getAvg('grok_specificity')}/5</span></div>
           <div className="flex flex-col border-l-2 border-[#5DCAA5] pl-3"><span className="text-[#5DCAA5] text-[10px] uppercase font-bold">Llama Avg</span><span className="text-white text-lg font-serif">{getAvg('llama_specificity')}/5</span></div>
        </div>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-white/10 shadow-2xl">
        <table className="w-full text-left text-sm text-white border-collapse">
          <thead className="bg-[#0a0a0a] text-ethereal-muted uppercase text-[10px] tracking-widest border-b border-white/10">
            <tr>
              <th className="p-5 font-bold">Origin</th>
              <th className="p-5 min-w-[250px] font-bold">Source Stimulus</th>
              <th className="p-5 text-[#7C6FF7] font-black border-l border-white/5 bg-[#7C6FF7]/5">Gemini Eval</th>
              <th className="p-5 text-[#F0997B] font-black border-l border-white/5 bg-[#F0997B]/5">GPT-OSS Eval</th>
              <th className="p-5 text-[#5DCAA5] font-black border-l border-white/5 bg-[#5DCAA5]/5">Llama Eval</th>
              <th className="p-5 text-center font-bold">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/10 bg-[#050505]">
            {paginated.map((e) => {
              const r = localRatings[e.id] || {};
              const isSaved = r.gemini_specificity && r.grok_specificity && r.llama_specificity;
              
              const ModelCol = ({ model, color }: any) => {
                const trigs = e.research?.[model]?.analysis?.triggers;
                const failed = !e.research?.[model]?.valid_json;
                
                return (
                  <td className={`p-5 border-l border-white/5 align-top space-y-4`} style={{backgroundColor: `${color}05`}}>
                    <div className="text-[11px] leading-relaxed">
                      {failed ? (
                        <span className="px-2 py-0.5 rounded-full bg-red-500/10 text-red-500 border border-red-500/20 font-bold uppercase tracking-tighter italic">Analysis Failed</span>
                      ) : !trigs || trigs.length === 0 ? (
                        <span className="px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-500 border border-amber-500/20 font-bold uppercase tracking-tighter italic">Zero Detection</span>
                      ) : (
                        <ul className="space-y-1">
                          {trigs.map((t: string, i: number) => <li key={i} className="flex gap-2"><span className="opacity-40">•</span>{t}</li>)}
                        </ul>
                      )}
                    </div>
                    
                    <div className="pt-3 border-t border-white/5 flex flex-col gap-3">
                       <StarRow entryId={e.id} model={model} currentStars={(r as any)[`${model}_specificity`]} color={color} metric="specificity" />
                       <StarRow entryId={e.id} model={model} currentStars={(r as any)[`${model}_hallucination`]} color={color} metric="hallucination" />
                    </div>
                  </td>
                );
              };

              return (
              <tr key={e.id} className="hover:bg-white/5 transition group">
                <td className="p-5 text-ethereal-muted whitespace-nowrap align-top">
                   <span className="block font-mono text-[10px]">{new Date(e.createdAt?.seconds * 1000).toLocaleDateString()}</span>
                   <span className="block text-[9px] mt-1 text-ethereal-primary/40 uppercase font-black">ID: {e.id.slice(0, 4)}</span>
                </td>
                <td className="p-5 italic text-ethereal-muted text-[13px] leading-relaxed align-top group-hover:text-white transition-colors">
                  &quot;{e.text?.slice(0, 120)}{e.text?.length > 120 ? '...' : ''}&quot;
                </td>
                
                <ModelCol model="gemini" color="#7C6FF7" />
                <ModelCol model="grok" color="#F0997B" />
                <ModelCol model="llama" color="#5DCAA5" />

                <td className="p-5 text-center align-top">
                  {isSaved ? (
                     <span className="text-[9px] text-green-400 bg-green-400/10 px-2 py-1 rounded-full border border-green-500/20 uppercase font-black">Verified</span>
                  ) : (
                     <span className="text-[9px] text-ethereal-muted bg-white/5 px-2 py-1 rounded-full border border-white/10 uppercase font-black">Queue</span>
                  )}
                </td>
              </tr>
            )})}
            {paginated.length === 0 && (
               <tr><td colSpan={6} className="p-8 text-center text-ethereal-muted font-serif">Awaiting stimulus data...</td></tr>
            )}
          </tbody>
        </table>
      </div>

      {entries.length > itemsPerPage && (
         <div className="flex justify-between items-center text-sm text-ethereal-muted">
            <span>Showing {page * itemsPerPage + 1} to {Math.min((page + 1) * itemsPerPage, entries.length)} of {entries.length}</span>
            <div className="flex gap-2">
               <button onClick={() => setPage(p => Math.max(0, p-1))} disabled={page === 0} className="p-2 glass-card hover:bg-white/10 disabled:opacity-50"><ChevronLeft className="w-4 h-4"/></button>
               <button onClick={() => setPage(p => Math.min(Math.ceil(entries.length/itemsPerPage)-1, p+1))} disabled={(page+1)*itemsPerPage >= entries.length} className="p-2 glass-card hover:bg-white/10 disabled:opacity-50"><ChevronRight className="w-4 h-4"/></button>
            </div>
         </div>
      )}
    </div>
  );
}
