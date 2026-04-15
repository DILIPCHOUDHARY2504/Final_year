"use client";

import { ResearchEntry } from "@/lib/adminData";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, ScatterChart, Scatter, ZAxis } from "recharts";

export function CalibrationMatrix({ entries }: { entries: ResearchEntry[] }) {
  // Filter entries that have user_stress reported
  const calibratedEntries = entries
    .filter(e => e.user_stress !== undefined)
    .sort((a,b) => (a.createdAt?.seconds || 0) - (b.createdAt?.seconds||0));

  const chartData = calibratedEntries.map((e, index) => ({
    name: `Entry ${index + 1}`,
    user: e.user_stress,
    gemini: e.research?.gemini?.analysis?.stress_level || 0,
    gptoss: e.research?.grok?.analysis?.stress_level || 0,
    llama: e.research?.llama?.analysis?.stress_level || 0,
  }));

  const calculateMAE = (model: 'gemini' | 'gptoss' | 'llama') => {
    if (calibratedEntries.length === 0) return "0.00";
    const totalError = calibratedEntries.reduce((acc, e) => {
      const modelStress = (e.research as any)[model === 'gptoss' ? 'grok' : model]?.analysis?.stress_level || 0;
      return acc + Math.abs((e.user_stress || 0) - modelStress);
    }, 0);
    return (totalError / calibratedEntries.length).toFixed(2);
  };

  if (calibratedEntries.length === 0) {
    return (
      <div className="glass-card p-12 text-center">
        <h3 className="text-xl font-serif text-white mb-2">Metric 9: Stress Calibration Accuracy</h3>
        <p className="text-ethereal-muted max-w-md mx-auto">
          Currently awaiting user study data. Once students provide self-reported stress levels, this matrix will plot AI detection accuracy.
        </p>
      </div>
    );
  }

  const maeGemini = calculateMAE('gemini');
  const maeGPT = calculateMAE('gptoss');
  const maeLlama = calculateMAE('llama');

  const winner = [
    { name: 'Gemini', score: parseFloat(maeGemini) },
    { name: 'GPT-OSS', score: parseFloat(maeGPT) },
    { name: 'Llama', score: parseFloat(maeLlama) }
  ].sort((a,b) => a.score - b.score)[0];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div className="lg:col-span-2 glass-card p-6 h-[400px]">
        <h3 className="text-lg font-serif text-white mb-6">Reality vs. AI Perception</h3>
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#ffffff05" />
            <XAxis dataKey="name" stroke="#ffffff40" fontSize={10} />
            <YAxis stroke="#ffffff40" fontSize={10} domain={[0, 10]} />
            <Tooltip 
              contentStyle={{ backgroundColor: '#0a0a0a', border: '1px solid #ffffff10', borderRadius: '12px' }}
              itemStyle={{ fontSize: '12px' }}
            />
            <Legend verticalAlign="top" height={36} />
            <Line type="monotone" dataKey="user" name="Actual (User)" stroke="#ffffff" strokeWidth={3} dot={{ r: 4 }} />
            <Line type="monotone" dataKey="gemini" name="Gemini" stroke="#7C6FF7" strokeWidth={1} strokeDasharray="5 5" />
            <Line type="monotone" dataKey="gptoss" name="GPT-OSS" stroke="#F0997B" strokeWidth={1} strokeDasharray="5 5" />
            <Line type="monotone" dataKey="llama" name="Llama" stroke="#5DCAA5" strokeWidth={1} strokeDasharray="5 5" />
          </LineChart>
        </ResponsiveContainer>
      </div>

      <div className="glass-card p-6 flex flex-col justify-between border-l-4 border-ethereal-primary/40">
        <div>
           <h3 className="text-sm font-bold uppercase tracking-widest text-ethereal-muted mb-4">Calibration Error (MAE)</h3>
           <div className="space-y-4">
             <div className="flex justify-between items-end border-b border-white/5 pb-2">
                <span className="text-[#7C6FF7] text-xs font-bold">Gemini Gap</span>
                <span className="text-white text-xl font-serif">{maeGemini} <span className="text-[10px] text-ethereal-muted">avg error</span></span>
             </div>
             <div className="flex justify-between items-end border-b border-white/5 pb-2">
                <span className="text-[#F0997B] text-xs font-bold">GPT-OSS Gap</span>
                <span className="text-white text-xl font-serif">{maeGPT}</span>
             </div>
             <div className="flex justify-between items-end border-b border-white/5 pb-2">
                <span className="text-[#5DCAA5] text-xs font-bold">Llama Gap</span>
                <span className="text-white text-xl font-serif">{maeLlama}</span>
             </div>
           </div>
        </div>

        <div className="mt-8 bg-ethereal-primary/10 p-4 rounded-xl border border-ethereal-primary/20">
           <span className="text-[10px] text-ethereal-primary uppercase font-black block mb-1">Empirical Result</span>
           <p className="text-white text-sm font-serif">
             <span className="font-bold underlineDecoration-ethereal-primary">{winner.name}</span> is currently the most calibrated to human internal experience with the lowest deviation.
           </p>
        </div>
      </div>
    </div>
  );
}
