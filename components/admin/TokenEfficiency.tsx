"use client";

import { ScatterChart, Scatter, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";

export function TokenEfficiency({ entries, ratings }: { entries: any[], ratings: any }) {
  const geminiData: any[] = [];
  const grokData: any[] = [];
  const llamaData: any[] = [];

  let gTokenSum = 0, gTokenCount = 0, gSpecSum = 0, gSpecCount = 0;
  let grTokenSum = 0, grTokenCount = 0, grSpecSum = 0, grSpecCount = 0;
  let lTokenSum = 0, lTokenCount = 0, lSpecSum = 0, lSpecCount = 0;

  entries.forEach(e => {
    const r = ratings[e.id] || {};
    
    // Gemini
    const gTokens = e.research?.gemini?.output_tokens;
    const gSpec = r.gemini_specificity;
    if (gTokens != null && gTokens > 0) {
      gTokenSum += gTokens;
      gTokenCount++;
      if (gSpec != null) {
        geminiData.push({ x: gTokens, y: gSpec });
        gSpecSum += gSpec;
        gSpecCount++;
      }
    }

    // Grok
    const grTokens = e.research?.grok?.output_tokens;
    const grSpec = r.grok_specificity;
    if (grTokens != null && grTokens > 0) {
      grTokenSum += grTokens;
      grTokenCount++;
      if (grSpec != null) {
        grokData.push({ x: grTokens, y: grSpec });
        grSpecSum += grSpec;
        grSpecCount++;
      }
    }

    // Llama
    const lTokens = e.research?.llama?.output_tokens;
    const lSpec = r.llama_specificity;
    if (lTokens != null && lTokens > 0) {
      lTokenSum += lTokens;
      lTokenCount++;
      if (lSpec != null) {
        llamaData.push({ x: lTokens, y: lSpec });
        lSpecSum += lSpec;
        lSpecCount++;
      }
    }
  });

  const getStats = (name: string, tokenSum: number, tokenCount: number, specSum: number, specCount: number, color: string) => {
    const avgTokens = tokenCount ? tokenSum / tokenCount : 0;
    const avgSpec = specCount ? specSum / specCount : 0;
    const density = avgTokens > 0 ? (avgSpec / avgTokens) * 1000 : 0;
    return { name, avgTokens, avgSpec, density, color };
  };

  const stats = [
    getStats("Gemini", gTokenSum, gTokenCount, gSpecSum, gSpecCount, "text-[#7C6FF7]"),
    getStats("Grok", grTokenSum, grTokenCount, grSpecSum, grSpecCount, "text-[#F0997B]"),
    getStats("Llama", lTokenSum, lTokenCount, lSpecSum, lSpecCount, "text-[#5DCAA5]")
  ].sort((a, b) => b.density - a.density);

  return (
    <div className="glass-card p-6 flex flex-col space-y-4">
      <div>
        <h2 className="text-xl font-serif text-white">Token efficiency</h2>
        <p className="text-sm text-ethereal-muted mt-1">Insight per token — output tokens vs specificity score.</p>
      </div>
      
      <div className="h-80 w-full mt-4">
        <ResponsiveContainer width="100%" height="100%">
          <ScatterChart margin={{ top: 20, right: 20, bottom: 20, left: 10 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" />
            <XAxis type="number" dataKey="x" name="Tokens" stroke="#ffffff50" tick={{ fill: "#ffffff50", fontSize: 12 }} />
            <YAxis type="number" dataKey="y" name="Specificity" domain={[1, 5]} stroke="#ffffff50" tick={{ fill: "#ffffff50", fontSize: 12 }} />
            <Tooltip 
              cursor={{ strokeDasharray: '3 3' }} 
              contentStyle={{ backgroundColor: "#111", border: "1px solid #333", borderRadius: "8px" }}
              itemStyle={{ color: "#fff" }}
              formatter={(value, name) => [value, name === 'x' ? 'Tokens' : 'Specificity']}
            />
            {geminiData.length > 0 && <Scatter name="Gemini" data={geminiData} fill="#7C6FF7" opacity={0.8} />}
            {grokData.length > 0 && <Scatter name="Grok" data={grokData} fill="#F0997B" opacity={0.8} />}
            {llamaData.length > 0 && <Scatter name="Llama" data={llamaData} fill="#5DCAA5" opacity={0.8} />}
          </ScatterChart>
        </ResponsiveContainer>
      </div>

      <div className="overflow-x-auto mt-6">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-white/10 text-ethereal-muted">
              <th className="pb-3 font-medium">Model</th>
              <th className="pb-3 font-medium">Avg output tokens</th>
              <th className="pb-3 font-medium">Avg specificity score</th>
              <th className="pb-3 font-medium">Insight density score</th>
              <th className="pb-3 font-medium text-right">Rank</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {stats.map((s, idx) => (
              <tr key={s.name} className="hover:bg-white/5 transition-colors">
                <td className={`py-4 font-medium ${s.color}`}>{s.name}</td>
                <td className="py-4 text-white/80">{s.avgTokens.toFixed(1)}</td>
                <td className="py-4 text-white/80">{s.avgSpec.toFixed(2)}</td>
                <td className="py-4 font-mono text-white">
                  <span className="bg-white/10 px-2 py-1 rounded text-xs">{s.density.toFixed(2)}</span>
                </td>
                <td className="py-4 text-right text-ethereal-muted">#{idx + 1}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      
      <p className="text-xs text-ethereal-muted mt-2">
        * Insight density = specificity score per 1000 tokens. Higher means the model extracts more meaningful psychological detail per token used.
      </p>
    </div>
  );
}
