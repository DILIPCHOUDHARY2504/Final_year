/* eslint-disable @typescript-eslint/no-explicit-any */
import { Layers, Zap, BarChart3, Users } from "lucide-react";

export function SummaryStats({ entries, totalUsers }: { entries: any[], totalUsers: number }) {
  if (!entries || entries.length === 0) return <div className="animate-pulse bg-white/5 h-24 rounded-xl" />;

  const startDate = new Date(Math.min(...entries.map(e => e.createdAt?.seconds * 1000 || Date.now())));
  const avg = totalUsers > 0 ? (entries.length / totalUsers).toFixed(1) : "0.0";

  const avgLatency = entries.length ? Math.round(entries.reduce((acc, e) => {
    const gl = e.research?.gemini?.latency_ms || 0;
    const gr = e.research?.grok?.latency_ms || 0;
    const ll = e.research?.llama?.latency_ms || 0;
    return acc + (gl + gr + ll) / 3;
  }, 0) / entries.length) : 0;

  const totalPatterns = (model: string) => {
    return entries.reduce((acc, e) => {
      const p = (e.research as any)[model]?.analysis?.cognitive_patterns?.length || 0;
      return acc + p;
    }, 0);
  };

  const avgPatterns = (model: string) => {
    if (!entries.length) return 0;
    return (totalPatterns(model) / entries.length).toFixed(1);
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      <div className="glass-card p-4 border-l-4 border-ethereal-primary/40">
        <h3 className="text-xs uppercase tracking-widest text-ethereal-muted mb-1 flex items-center gap-2">
           <Layers className="w-3 h-3" /> Sample Magnitude
        </h3>
        <p className="text-2xl font-serif text-white">{entries.length} <span className="text-xs text-ethereal-muted">entries</span></p>
      </div>

      <div className="glass-card p-4 border-l-4 border-green-400/40">
        <h3 className="text-xs uppercase tracking-widest text-ethereal-muted mb-1 flex items-center gap-2">
           <Zap className="w-3 h-3" /> Global Latency
        </h3>
        <p className="text-2xl font-serif text-white">{avgLatency} <span className="text-xs text-ethereal-muted">ms avg</span></p>
      </div>

      <div className="glass-card p-4 border-l-4 border-ethereal-secondary/40">
        <h3 className="text-xs uppercase tracking-widest text-ethereal-muted mb-1 flex items-center gap-2">
           <Users className="w-3 h-3" /> Participant Count
        </h3>
        <p className="text-2xl font-serif text-white">{totalUsers} <span className="text-xs text-ethereal-muted">users</span></p>
      </div>

      <div className="glass-card p-4 border-l-4 border-amber-400/40">
        <h3 className="text-xs uppercase tracking-widest text-ethereal-muted mb-1 flex items-center gap-2">
           <BarChart3 className="w-3 h-3" /> Metric 10: Detection Depth
        </h3>
        <div className="flex gap-4 items-center">
           <span className="text-xs font-bold text-[#7C6FF7]">{avgPatterns('gemini')}</span>
           <span className="text-white/10">|</span>
           <span className="text-xs font-bold text-[#F0997B]">{avgPatterns('grok')}</span>
           <span className="text-white/10">|</span>
           <span className="text-xs font-bold text-[#5DCAA5]">{avgPatterns('llama')}</span>
        </div>
      </div>
    </div>
  );
}
