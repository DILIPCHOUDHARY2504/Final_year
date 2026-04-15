/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

export function ValidityRate({ entries }: { entries: any[] }) {
  if (!entries || entries.length === 0) return <div className="h-[400px] bg-white/5 rounded-xl animate-pulse" />;

  const getValid = (model: 'gemini' | 'grok' | 'llama') => {
    const validCount = entries.filter(e => e.research?.[model]?.valid_json === true).length;
    const rate = entries.length > 0 ? Math.round((validCount / entries.length) * 100) : 0;
    return { validCount, rate };
  };

  const g = getValid('gemini');
  const gr = getValid('grok');
  const l = getValid('llama');

  const CircleBar = ({ rate, color, total, valid, title }: any) => {
     const radius = 40;
     const circumference = 2 * Math.PI * radius;
     const offset = circumference - (rate / 100) * circumference;
     return (
        <div className="flex flex-col items-center gap-2">
           <svg width="100" height="100" className="transform -rotate-90">
             <circle cx="50" cy="50" r={radius} stroke="rgba(255,255,255,0.1)" strokeWidth="8" fill="transparent" />
             <circle cx="50" cy="50" r={radius} stroke={color} strokeWidth="8" fill="transparent" strokeDasharray={circumference} strokeDashoffset={offset} strokeLinecap="round" />
           </svg>
           <span className="font-bold text-xl" style={{color}}>{rate}%</span>
           <span className="text-xs text-ethereal-muted">{title} — {valid}/{total} valid</span>
        </div>
     );
  };

  return (
    <div className="glass-card p-6 flex flex-col space-y-8">
      <h2 className="text-xl font-serif text-white">JSON validity rate per model</h2>
      
      <div className="flex flex-col md:flex-row justify-around items-center gap-6">
         <CircleBar rate={g.rate} color="#7C6FF7" total={entries.length} valid={g.validCount} title="Gemini" />
         <CircleBar rate={gr.rate} color="#F0997B" total={entries.length} valid={gr.validCount} title="Grok" />
         <CircleBar rate={l.rate} color="#5DCAA5" total={entries.length} valid={l.validCount} title="Llama" />
      </div>

      <div className="flex flex-col gap-4 bg-black/20 p-4 rounded-xl border border-white/5">
        {[
          { key: 'gemini', color: '#7C6FF7', label: 'Gemini' },
          { key: 'grok', color: '#F0997B', label: 'Grok' },
          { key: 'llama', color: '#5DCAA5', label: 'Llama' }
        ].map(model => (
          <div key={model.key} className="flex gap-2 flex-wrap items-center">
            <span className="w-16 text-xs uppercase text-ethereal-muted mr-2">{model.label}</span>
            {entries.slice(0, 100).map((e, i) => (
              <span key={i} className={`w-2 h-2 rounded-full ${e.research?.[model.key]?.valid_json ? 'bg-green-500' : 'bg-red-500'}`} title={`Entry ${i+1}`} />
            ))}
          </div>
        ))}
        {entries.length > 100 && <span className="text-xs text-ethereal-muted mt-2">Displaying first 100 entries mapping.</span>}
      </div>

      <table className="w-full text-left text-sm text-ethereal-muted">
         <thead>
           <tr className="border-b border-white/10 uppercase tracking-wider text-xs">
              <th className="p-3">Model</th>
              <th className="p-3">Valid</th>
              <th className="p-3">Invalid</th>
              <th className="p-3">Rate %</th>
           </tr>
         </thead>
         <tbody>
           <tr className="border-b border-white/5">
             <td className="p-3 text-[#7C6FF7] font-medium">Gemini</td>
             <td className="p-3">{g.validCount}</td><td className="p-3">{entries.length - g.validCount}</td><td className="p-3">{g.rate}%</td>
           </tr>
           <tr className="border-b border-white/5">
             <td className="p-3 text-[#F0997B] font-medium">Grok</td>
             <td className="p-3">{gr.validCount}</td><td className="p-3">{entries.length - gr.validCount}</td><td className="p-3">{gr.rate}%</td>
           </tr>
           <tr>
             <td className="p-3 text-[#5DCAA5] font-medium">Llama</td>
             <td className="p-3">{l.validCount}</td><td className="p-3">{entries.length - l.validCount}</td><td className="p-3">{l.rate}%</td>
           </tr>
         </tbody>
      </table>
    </div>
  );
}
