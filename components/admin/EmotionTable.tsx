/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useState, useMemo } from "react";
import { Search, ChevronLeft, ChevronRight } from "lucide-react";

export function EmotionTable({ entries }: { entries: any[] }) {
  const [page, setPage] = useState(0);
  const [search, setSearch] = useState("");
  const itemsPerPage = 10;

  const data = useMemo(() => {
    return entries.map((e, idx) => {
      const g = e.research?.gemini?.analysis?.emotion_primary || "N/A";
      const gr = e.research?.grok?.analysis?.emotion_primary || "N/A";
      const l = e.research?.llama?.analysis?.emotion_primary || "N/A";
      
      const set = new Set([g.toLowerCase(), gr.toLowerCase(), l.toLowerCase()]);
      let matchType = "No match";
      let badgeColor = "bg-red-500/20 text-red-400 border-red-500/50";
      
      if (set.size === 1 && !set.has("n/a")) {
        matchType = "All agree";
        badgeColor = "bg-green-500/20 text-green-400 border-green-500/50";
      } else if (set.size === 2) {
        matchType = "2 agree";
        badgeColor = "bg-amber-500/20 text-amber-400 border-amber-500/50";
      }

      return {
        id: e.id || idx,
        date: new Date(e.createdAt?.seconds * 1000).toLocaleDateString(),
        gemini: g,
        grok: gr,
        llama: l,
        matchType,
        badgeColor,
        searchStr: `${g} ${gr} ${l} ${matchType}`.toLowerCase()
      };
    }).filter(d => search === "" || d.searchStr.includes(search.toLowerCase()));
  }, [entries, search]);

  const allAgreePercent = entries.length ? Math.round((data.filter(d => d.matchType === "All agree").length / entries.length) * 100) : 0;
  const twoAgreePercent = entries.length ? Math.round((data.filter(d => d.matchType === "2 agree").length / entries.length) * 100) : 0;

  const paginated = data.slice(page * itemsPerPage, (page + 1) * itemsPerPage);

  return (
    <div className="glass-card p-6 flex flex-col space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-xl font-serif text-white">Emotion label comparison</h2>
          <div className="flex gap-4 mt-2 text-sm text-ethereal-muted">
            <span className="flex items-center gap-2"><div className="w-2 h-2 rounded-full bg-green-500" /> All 3 agree: {allAgreePercent}% of entries</span>
            <span className="flex items-center gap-2"><div className="w-2 h-2 rounded-full bg-amber-500" /> At least 2 agree: {twoAgreePercent}% of entries</span>
          </div>
        </div>
        
        <div className="relative w-full md:w-64">
           <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-ethereal-muted" />
           <input 
             value={search} onChange={e => {setSearch(e.target.value); setPage(0);}}
             placeholder="Filter emotion..."
             className="w-full bg-black/40 border border-white/10 rounded-full pl-10 pr-4 py-2 text-sm text-white focus:border-ethereal-primary outline-none transition"
           />
        </div>
      </div>

      <div className="overflow-x-auto rounded-xl border border-white/5 bg-black/20">
        <table className="w-full text-left text-sm text-white">
          <thead className="bg-white/5 text-ethereal-muted uppercase text-xs tracking-wider border-b border-white/10">
            <tr>
              <th className="p-4">#</th>
              <th className="p-4">Date</th>
              <th className="p-4 font-bold text-[#7C6FF7]">Gemini</th>
              <th className="p-4 font-bold text-[#F0997B]">GPT-OSS 120B</th>
              <th className="p-4 font-bold text-[#5DCAA5]">Llama</th>
              <th className="p-4">Match?</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {paginated.map((row, i) => (
              <tr key={row.id} className="hover:bg-white/5 transition">
                <td className="p-4 text-ethereal-muted">{page * itemsPerPage + i + 1}</td>
                <td className="p-4 text-ethereal-muted">{row.date}</td>
                <td className="p-4">{row.gemini}</td>
                <td className="p-4">{row.grok}</td>
                <td className="p-4">{row.llama}</td>
                <td className="p-4">
                   <span className={`px-2 py-1 text-xs border rounded-md ${row.badgeColor}`}>{row.matchType}</span>
                </td>
              </tr>
            ))}
            {paginated.length === 0 && (
               <tr><td colSpan={6} className="p-8 text-center text-ethereal-muted">No entries match your filter.</td></tr>
            )}
          </tbody>
        </table>
      </div>

      {data.length > itemsPerPage && (
         <div className="flex justify-between items-center text-sm text-ethereal-muted">
            <span>Showing {page * itemsPerPage + 1} to {Math.min((page + 1) * itemsPerPage, data.length)} of {data.length}</span>
            <div className="flex gap-2">
               <button onClick={() => setPage(p => Math.max(0, p-1))} disabled={page === 0} className="p-2 glass-card hover:bg-white/10 disabled:opacity-50"><ChevronLeft className="w-4 h-4"/></button>
               <button onClick={() => setPage(p => Math.min(Math.ceil(data.length/itemsPerPage)-1, p+1))} disabled={(page+1)*itemsPerPage >= data.length} className="p-2 glass-card hover:bg-white/10 disabled:opacity-50"><ChevronRight className="w-4 h-4"/></button>
            </div>
         </div>
      )}
    </div>
  );
}
