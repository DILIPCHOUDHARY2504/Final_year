/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useMemo } from "react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Legend } from "recharts";

export function LatencyChart({ entries }: { entries: any[] }) {
  const data = useMemo(() => {
    return entries.slice().sort((a,b) => (a.createdAt?.seconds||0) - (b.createdAt?.seconds||0)).map((e, idx) => ({
      name: `Entry ${idx + 1}`,
      Gemini: e.research?.gemini?.latency_ms || 0,
      Grok: e.research?.grok?.latency_ms || 0,
      Llama: e.research?.llama?.latency_ms || 0
    }));
  }, [entries]);

  if (!entries || entries.length === 0) return <div className="h-[400px] bg-white/5 rounded-xl animate-pulse" />;

  const getStats = (key: 'Gemini' | 'Grok' | 'Llama') => {
    const latencies = data.map(d => d[key]);
    const max = Math.max(...latencies);
    const min = Math.min(...latencies);
    const avg = latencies.reduce((a,b)=>a+b, 0) / (latencies.length || 1);
    const sorted = [...latencies].sort((a,b)=>a-b);
    const median = sorted[Math.floor(sorted.length / 2)];
    return { avg: Math.round(avg), min: Math.round(min), max: Math.round(max), median: Math.round(median) };
  };

  const gStats = getStats('Gemini');
  const grStats = getStats('Grok');
  const lStats = getStats('Llama');

  return (
    <div className="glass-card p-6 flex flex-col space-y-6">
      <h2 className="text-xl font-serif text-white">Response latency per model (ms)</h2>
      <div className="h-[300px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
            <XAxis dataKey="name" stroke="#9ca3af" fontSize={12} tickLine={false} />
            <YAxis stroke="#9ca3af" fontSize={12} tickLine={false} />
            <Tooltip contentStyle={{ backgroundColor: 'rgba(0,0,0,0.8)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px' }} />
            <Legend />
            <Bar dataKey="Gemini" fill="#7C6FF7" radius={[4,4,0,0]} />
            <Bar dataKey="Grok" fill="#F0997B" radius={[4,4,0,0]} />
            <Bar dataKey="Llama" fill="#5DCAA5" radius={[4,4,0,0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm text-ethereal-muted">
          <thead>
            <tr className="border-b border-white/10 uppercase tracking-wider text-xs">
              <th className="p-3">Model</th>
              <th className="p-3">Avg Latency</th>
              <th className="p-3">Min</th>
              <th className="p-3">Max</th>
              <th className="p-3">Median</th>
            </tr>
          </thead>
          <tbody>
            <tr className="border-b border-white/5">
              <td className="p-3 text-[#7C6FF7] font-medium">Gemini</td>
              <td className="p-3">{gStats.avg}</td><td className="p-3">{gStats.min}</td><td className="p-3">{gStats.max}</td><td className="p-3">{gStats.median}</td>
            </tr>
            <tr className="border-b border-white/5">
              <td className="p-3 text-[#F0997B] font-medium">Grok</td>
              <td className="p-3">{grStats.avg}</td><td className="p-3">{grStats.min}</td><td className="p-3">{grStats.max}</td><td className="p-3">{grStats.median}</td>
            </tr>
            <tr>
              <td className="p-3 text-[#5DCAA5] font-medium">Llama</td>
              <td className="p-3">{lStats.avg}</td><td className="p-3">{lStats.min}</td><td className="p-3">{lStats.max}</td><td className="p-3">{lStats.median}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}
