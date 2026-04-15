/* eslint-disable @typescript-eslint/no-explicit-any */
import { collectionGroup, getDocs, doc, setDoc, Timestamp, collection } from "firebase/firestore";
import { db } from "@/lib/firebase";

export interface ResearchEntry {
  id: string;
  userId: string;
  wordCount: number;
  text: string;
  user_stress?: number; // Self-reported stress 1-10
  createdAt: Timestamp;
  research: {
    gemini: { analysis: any; latency_ms: number; valid_json: boolean; output_tokens?: number };
    grok: { analysis: any; latency_ms: number; valid_json: boolean; output_tokens?: number };
    llama: { analysis: any; latency_ms: number; valid_json: boolean; output_tokens?: number };
    primary_model?: string;
  };
}

export interface AdminRating {
  id: string;
  gemini_specificity?: number;
  grok_specificity?: number;
  llama_specificity?: number;
  gemini_hallucination?: number; // 1-5 (5 = Perfect, 1 = Invented many facts)
  grok_hallucination?: number;
  llama_hallucination?: number;
  ratedAt: Timestamp;
}

export async function fetchAllEntries(): Promise<ResearchEntry[]> {
  const q = collectionGroup(db, "entries");
  const snap = await getDocs(q);
  
  return snap.docs
    .map(docSnap => {
      // Extract userId from the path: journals/{userId}/entries/{entryId}
      const pathSegments = docSnap.ref.path.split('/');
      const userId = pathSegments[pathSegments.length - 3] || 'unknown';
      return { id: docSnap.id, userId, ...docSnap.data() } as ResearchEntry;
    })
    .filter(entry => entry.research); // Only return entries with research blocks attached
}

export async function fetchAllUsers(): Promise<number> {
  const snap = await getDocs(collection(db, "users"));
  return snap.docs.length;
}

export async function fetchRatings(): Promise<Record<string, AdminRating>> {
  const snap = await getDocs(collection(db, "admin_ratings"));
  const ratings: Record<string, AdminRating> = {};
  snap.docs.forEach((docSnap) => {
    ratings[docSnap.id] = { id: docSnap.id, ...docSnap.data() } as AdminRating;
  });
  return ratings;
}

export async function saveRating(id: string, model: "gemini" | "grok" | "llama", n: number, metric: "specificity" | "hallucination" = "specificity") {
  const ratingRef = doc(db, "admin_ratings", id);
  await setDoc(ratingRef, {
    [`${model}_${metric}`]: n,
    ratedAt: Timestamp.now()
  }, { merge: true });
}

export async function saveCalibration(userId: string, entryId: string, stressLevel: number) {
  const entryRef = doc(db, `journals/${userId}/entries`, entryId);
  await setDoc(entryRef, {
    user_stress: stressLevel
  }, { merge: true });
}

export async function hashUserId(id: string): Promise<string> {
  const msgBuffer = new TextEncoder().encode(id);
  const hashBuffer = await crypto.subtle.digest('SHA-256', msgBuffer);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
}

export function exportCSV(data: string, filename: string) {
  const blob = new Blob([data], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.setAttribute("href", url);
  link.setAttribute("download", filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

export function exportSummaryJSON(data: any, filename: string) {
  const jsonStr = JSON.stringify(data, null, 2);
  const blob = new Blob([jsonStr], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.setAttribute("href", url);
  link.setAttribute("download", filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
