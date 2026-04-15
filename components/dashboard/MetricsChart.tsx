"use client";

import { useMemo } from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { JournalEntry } from "@/lib/types";
import { format } from "date-fns";

export function MetricsChart({ entries }: { entries: JournalEntry[] }) {
  const data = useMemo(() => {
    // We want chronological order for the graph
    const sorted = [...entries].reverse(); 
    
    return sorted.map((entry) => {
      // Handle Date from Firebase Timestamp
      const d = entry.createdAt?.toDate ? entry.createdAt.toDate() : new Date((entry.createdAt as unknown) as string | number);
      const intensity = entry.analysis?.emotion_intensity || 0;
      const stress = entry.analysis?.stress_level || 0;
      
      return {
        dateStr: d ? format(d, "MMM dd") : "",
        Emotion: intensity,
        Stress: stress,
      };
    }).filter(e => e.dateStr !== "");
  }, [entries]);

  if (data.length === 0) {
    return (
      <div className="w-full h-64 flex items-center justify-center text-ethereal-muted border border-white/5 rounded-2xl bg-white/5">
        Not enough entries to chart your journey yet.
      </div>
    );
  }

  return (
    <div className="w-full h-72">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
          <XAxis 
            dataKey="dateStr" 
            stroke="#6b7280" 
            fontSize={12} 
            tickLine={false} 
            axisLine={false}
          />
          <YAxis 
            stroke="#6b7280" 
            fontSize={12} 
            tickLine={false} 
            axisLine={false} 
            domain={[0, 10]}
          />
          <Tooltip 
            contentStyle={{ 
              backgroundColor: '#1E1B2E', 
              borderColor: '#9b8bf440',
              borderRadius: '12px',
              fontFamily: 'inherit',
              color: '#f3f4f6'
            }}
            itemStyle={{ color: '#fff' }}
          />
          <Line 
            type="monotone" 
            dataKey="Emotion" 
            stroke="#9b8bf4" 
            strokeWidth={3}
            dot={{ r: 4, fill: "#9b8bf4", strokeWidth: 0 }}
            activeDot={{ r: 6, fill: "#fff", stroke: "#9b8bf4" }}
          />
          <Line 
            type="monotone" 
            dataKey="Stress" 
            stroke="#f472b6" 
            strokeWidth={3}
            dot={{ r: 4, fill: "#f472b6", strokeWidth: 0 }}
            activeDot={{ r: 6, fill: "#fff", stroke: "#f472b6" }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
