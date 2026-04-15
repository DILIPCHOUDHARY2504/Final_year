"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { auth } from "@/lib/firebase";
import { onAuthStateChanged } from "firebase/auth";
import { fetchAllEntries, fetchAllUsers, fetchRatings, ResearchEntry, AdminRating } from "@/lib/adminData";

import { SummaryStats } from "@/components/admin/SummaryStats";
import { LatencyChart } from "@/components/admin/LatencyChart";
import { ValidityRate } from "@/components/admin/ValidityRate";
import { EmotionTable } from "@/components/admin/EmotionTable";
import { CalibrationMatrix } from "@/components/admin/CalibrationMatrix";
import { SpecificityRater } from "@/components/admin/SpecificityRater";
import { EntryComparison } from "@/components/admin/EntryComparison";
import { ExportButtons } from "@/components/admin/ExportButtons";
import { TokenEfficiency } from "@/components/admin/TokenEfficiency";

export default function AdminResearchPage() {
  const router = useRouter();
  const [loadingAuth, setLoadingAuth] = useState(true);
  
  const [entries, setEntries] = useState<ResearchEntry[]>([]);
  const [totalUsers, setTotalUsers] = useState(0);
  const [ratings, setRatings] = useState<Record<string, AdminRating>>({});
  const [dataLoading, setDataLoading] = useState(true);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (user) => {
      // 1. Auth check
      // 2. Email check
      const adminEmail = process.env.NEXT_PUBLIC_ADMIN_EMAIL || process.env.ADMIN_EMAIL || "gamercod108@gmail.com";
      
      if (!user || user.email !== adminEmail) {
        router.push("/dashboard");
      } else {
        setLoadingAuth(false);
        loadData();
      }
    });

    return () => unsub();
  }, [router]);

  const loadData = async () => {
    try {
      const [e, u, r] = await Promise.all([
        fetchAllEntries(),
        fetchAllUsers(),
        fetchRatings()
      ]);
      setEntries(e);
      setTotalUsers(u);
      setRatings(r);
    } catch (err) {
      console.error("Failed to load admin data", err);
    } finally {
      setDataLoading(false);
    }
  };

  if (loadingAuth) return <div className="min-h-screen bg-[#050505]" />;

  return (
    <div className="min-h-screen bg-[#050505] p-6 lg:p-12 relative">
      
      {/* Back Button Overlay */}
      <button 
         onClick={() => router.push('/dashboard')}
         className="absolute top-8 right-12 px-4 py-2 bg-white/5 hover:bg-white/10 text-white rounded-lg border border-white/10 transition-colors flex items-center gap-2 text-sm"
      >
         ← Back to Sanctuary
      </button>

      {/* Header */}
      <div className="mb-12 flex justify-between items-start max-w-7xl mx-auto">
         <div>
           <h1 className="text-5xl font-serif text-white tracking-tight">Research Matrix</h1>
           <p className="text-ethereal-muted mt-3 text-lg">LLM comparison data — not visible to users</p>
         </div>
         <span className="px-4 py-2 bg-red-500/10 text-red-500 border border-red-500/20 rounded-full text-xs font-bold uppercase shadow-[0_0_20px_rgba(239,68,68,0.15)] tracking-widest mt-2">Level 4 Clearance</span>
      </div>

      <div className="max-w-7xl mx-auto">
        {dataLoading ? (
          <div className="space-y-8 animate-pulse">
             <div className="h-32 bg-white/5 rounded-2xl w-full" />
             <div className="h-[500px] bg-white/5 rounded-2xl w-full" />
             <div className="h-[500px] bg-white/5 rounded-2xl w-full" />
          </div>
        ) : (
          <div className="flex flex-col space-y-16 pb-32">
             <SummaryStats entries={entries} totalUsers={totalUsers} />
             
             <div className="space-y-6">
                <h2 className="text-xl font-serif text-white flex items-center gap-3">
                  <div className="w-1.5 h-6 bg-[#5DCAA5] rounded-full" />
                  Metric 9: User Study & Stress Calibration
                </h2>
                <CalibrationMatrix entries={entries} />
             </div>

             <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <div className="space-y-4">
                  <h3 className="text-xs uppercase tracking-widest text-ethereal-muted font-bold ml-1">Speed & Reliability</h3>
                  <LatencyChart entries={entries} />
                </div>
                <div className="space-y-4">
                  <h3 className="text-xs uppercase tracking-widest text-ethereal-muted font-bold ml-1">Parsing Integrity</h3>
                  <ValidityRate entries={entries} />
                </div>
             </div>

             <TokenEfficiency entries={entries} ratings={ratings} />

             <EmotionTable entries={entries} />
             <SpecificityRater entries={entries} ratings={ratings} setRatings={setRatings} />
             <EntryComparison entries={entries} />
             <ExportButtons entries={entries} ratings={ratings} totalUsers={totalUsers} />
          </div>
        )}
      </div>
    </div>
  );
}
