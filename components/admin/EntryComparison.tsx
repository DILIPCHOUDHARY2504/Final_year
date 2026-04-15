/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable react/no-unescaped-entities */
"use client";

import { useState } from "react";
import { ChevronDown, ChevronUp, ChevronLeft, ChevronRight, CheckCircle, XCircle } from "lucide-react";

export function EntryComparison({ entries }: { entries: any[] }) {
  const [expanded, setExpanded] = useState<string | null>(null);
  const [page, setPage] = useState(0);
  const itemsPerPage = 10;

  const paginated = entries.slice().sort((a,b)=> (b.createdAt?.seconds||0) - (a.createdAt?.seconds||0)).slice(page*itemsPerPage, (page+1)*itemsPerPage);

  const ModelCard = ({ name, data, color }: { name: string, data: any, color: string }) => {
    if (!data?.analysis) return <div className="border-l-4 rounded-r-xl bg-black/40 p-4" style={{borderColor: color}}><span className="text-ethereal-muted text-sm">{name} failed mapping.</span></div>;
    
    return (
      <div className="border-l-4 rounded-r-xl bg-black/40 p-6 flex flex-col gap-4 text-sm" style={{borderColor: color}}>
        <div className="flex justify-between items-center bg-black/40 p-3 rounded-lg border border-white/5 shadow-inner">
            <span className="font-bold uppercase tracking-widest text-[10px]" style={{color}}>{name}</span>
            <div className="flex gap-3 items-center text-xs font-mono">
                {data.valid_json ? <span className="flex items-center text-green-400 gap-1 bg-green-400/10 px-2 py-0.5 rounded-full"><CheckCircle className="w-3 h-3"/> JSON OK</span> : <span className="flex items-center text-red-500 gap-1 bg-red-500/10 px-2 py-0.5 rounded-full"><XCircle className="w-3 h-3"/> FAILED</span>}
                <span className="text-white/20">|</span>
                <span className="text-white/60">{data.latency_ms} ms</span>
            </div>
        </div>

        <div className="grid grid-cols-2 gap-3 mt-4 text-white">
            <div className="bg-white/5 p-3 rounded-xl border border-white/5 hover:bg-white/10 transition-colors">
                <span className="block text-[10px] uppercase tracking-wider text-ethereal-muted mb-1">Primary Emotion</span>
                <span className="font-semibold text-sm capitalize">{data.analysis?.emotion_primary || "N/A"}</span>
            </div>
            <div className="bg-white/5 p-3 rounded-xl border border-white/5 hover:bg-white/10 transition-colors">
                <span className="block text-[10px] uppercase tracking-wider text-ethereal-muted mb-1">Stress Level</span>
                <span className="font-semibold text-sm">{data.analysis?.stress_level || 0}/10</span>
            </div>
        </div>

        <div className="mt-4">
            <span className="block text-[10px] uppercase tracking-wider text-ethereal-muted mb-2">Secondary Emotions</span>
            <div className="flex flex-wrap gap-2">
                {data.analysis?.emotion_secondary?.length ? data.analysis.emotion_secondary.map((e: string, i: number) => <span key={i} className="px-2 py-1 bg-white/5 rounded-md text-xs text-white/80 border border-white/10">{e}</span>) : <span className="text-xs text-white/40 italic">None detected</span>}
            </div>
        </div>

        <div className="mt-4">
            <span className="block text-[10px] uppercase tracking-wider text-ethereal-muted mb-2">Cognitive Patterns</span>
            <div className="flex flex-wrap gap-2">
                {data.analysis?.cognitive_patterns?.length ? data.analysis.cognitive_patterns.map((p: string, i: number) => <span key={i} className="px-2.5 py-1 bg-[#1a1d2d] rounded-full text-[10px] text-ethereal-primary border border-ethereal-primary/20">{p}</span>) : <span className="text-xs text-white/40 italic">None detected</span>}
            </div>
        </div>

        <div className="mt-4 bg-black/30 p-4 rounded-xl border border-white/5">
            <span className="block text-[10px] uppercase tracking-wider text-ethereal-muted mb-2">Identified Triggers</span>
            <ul className="list-inside text-white/80 text-xs space-y-1.5 marker:text-white/30">
                {data.analysis?.triggers?.length ? data.analysis.triggers.map((t: string, i: number) => <li key={i} className="flex gap-2 items-start"><span className="text-ethereal-primary mt-0.5">•</span><span>{t}</span></li>) : <li className="text-white/40 italic">None detected</li>}
            </ul>
        </div>

        <div className="mt-4 bg-white/5 p-4 rounded-xl border-l-2" style={{borderLeftColor: color}}>
            <span className="block text-[10px] uppercase tracking-wider text-ethereal-muted mb-1">Summary</span>
            <span className="text-white/90 italic text-xs leading-relaxed font-serif">"{data.analysis?.summary || 'N/A'}"</span>
        </div>
      </div>
    );
  };

  return (
    <div className="glass-card p-6 flex flex-col space-y-6">
      <h2 className="text-xl font-serif text-white">Entry-by-entry full comparison</h2>
      
      <div className="divide-y divide-white/10 border border-white/10 rounded-xl overflow-hidden bg-black/20">
         {paginated.map(e => {
            const isExpanded = expanded === e.id;
            return (
               <div key={e.id} className="flex flex-col">
                  {/* Row Header */}
                  <button onClick={() => setExpanded(isExpanded ? null : e.id)} className="flex items-center justify-between p-4 hover:bg-white/5 transition text-left cursor-pointer outline-none">
                     <div className="flex items-center gap-4 flex-1">
                        <span className="text-xs text-ethereal-muted w-24 shrink-0">{new Date(e.createdAt?.seconds * 1000).toLocaleDateString()}</span>
                        <span className="text-sm text-white/80 italic truncate max-w-sm md:max-w-md">"{e.text?.slice(0, 80)}{e.text?.length > 80 ? '...' : ''}"</span>
                     </div>
                     <div className="flex items-center gap-3 shrink-0">
                        <div className="hidden md:flex gap-2">
                           <span className="px-2 py-1 text-[10px] rounded-full border border-[#7C6FF7]/30 bg-[#7C6FF7]/10 text-[#7C6FF7]">{e.research?.gemini?.analysis?.emotion_primary || "Err"}</span>
                           <span className="px-2 py-1 text-[10px] rounded-full border border-[#F0997B]/30 bg-[#F0997B]/10 text-[#F0997B]">{e.research?.grok?.analysis?.emotion_primary || "Err"}</span>
                           <span className="px-2 py-1 text-[10px] rounded-full border border-[#5DCAA5]/30 bg-[#5DCAA5]/10 text-[#5DCAA5]">{e.research?.llama?.analysis?.emotion_primary || "Err"}</span>
                        </div>
                        {isExpanded ? <ChevronUp className="w-4 h-4 text-ethereal-muted"/> : <ChevronDown className="w-4 h-4 text-ethereal-muted"/>}
                     </div>
                  </button>

                  {/* Expanded Content */}
                  {isExpanded && (
                     <div className="p-4 bg-black/40 border-t border-white/5">
                        <div className="p-4 mb-6 relative rounded-xl border border-white/10 bg-white/5">
                            <span className="absolute -top-3 left-4 bg-black px-2 text-xs text-ethereal-muted uppercase">Original Entry</span>
                            <p className="text-white/90 text-sm leading-relaxed">{e.text}</p>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                           <ModelCard name="Gemini Node" data={e.research?.gemini} color="#7C6FF7" />
                           <ModelCard name="GPT-OSS 120B" data={e.research?.grok} color="#F0997B" />
                           <ModelCard name="Llama Instance" data={e.research?.llama} color="#5DCAA5" />
                        </div>
                     </div>
                  )}
               </div>
            )
         })}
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
