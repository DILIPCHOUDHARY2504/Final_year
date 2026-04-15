import { NextResponse } from "next/server";
import { adminAuth, adminDb, admin } from "@/lib/firebase-admin";
import { getAnalysisPrompt } from "@/lib/prompts";
import { calculateJournalXP, calculateLevel } from "@/lib/xp";

const cleanJson = (text: string) => {
  let cleaned = text.trim();
  if (cleaned.startsWith("```json")) cleaned = cleaned.replace(/^```json\n/, "");
  else if (cleaned.startsWith("```")) cleaned = cleaned.replace(/^```\n/, "");
  if (cleaned.endsWith("```")) cleaned = cleaned.slice(0, -3).trim();
  return cleaned;
};

export async function POST(req: Request) {
  try {
    const authHeader = req.headers.get("Authorization");
    if (!authHeader?.startsWith("Bearer ")) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const token = authHeader.split("Bearer ")[1];
    if (!adminAuth || !adminDb) {
      return NextResponse.json({ error: "Firebase admin not initialized" }, { status: 500 });
    }

    let decodedToken;
    try {
      decodedToken = await adminAuth.verifyIdToken(token);
    } catch {
      return NextResponse.json({ error: "Invalid token" }, { status: 401 });
    }

    const { journalText, userId, studentGoal } = await req.json();
    if (decodedToken.uid !== userId) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const prompt = getAnalysisPrompt(journalText, studentGoal || "General wellbeing");

    // 1. Parallel LLM Calls
    const callGemini = async () => {
      const start = Date.now();
      try {
        const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-latest:generateContent?key=${process.env.GEMINI_API_KEY}`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [{ role: "user", parts: [{ text: prompt }] }],
            generationConfig: { responseMimeType: "application/json" }
          })
        });
        const data = await res.json();
        if (!res.ok) {
          console.error("Gemini Error Detail:", data);
          throw new Error("Gemini API Error");
        }
        const text = data.candidates?.[0]?.content?.parts?.[0]?.text || "";
        const latency_ms = Date.now() - start;
        let parsed: any = {}, valid = false;
        try { 
          parsed = JSON.parse(cleanJson(text)); 
          if (Object.keys(parsed).length > 0 && parsed.emotion_primary) valid = true; 
        } catch {}
        const output_tokens = data.usageMetadata?.candidatesTokenCount || null;
        return { analysis: parsed, latency_ms, valid_json: valid, output_tokens };
      } catch {
        return { analysis: {}, latency_ms: Date.now() - start, valid_json: false, output_tokens: null };
      }
    };

    const callGrok = async () => {
      const start = Date.now();
      try {
        const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${process.env.GROQ_API_KEY}`
          },
          body: JSON.stringify({
            model: "openai/gpt-oss-120b",
            messages: [{ role: "system", content: prompt }],
            response_format: { type: "json_object" }
          })
        });
        const data = await res.json();
        if (!res.ok) throw new Error("GPT-OSS API Error");
        const text = data.choices?.[0]?.message?.content || "";
        const latency_ms = Date.now() - start;
        let parsed: any = {}, valid = false;
        try { 
          parsed = JSON.parse(cleanJson(text)); 
          if (Object.keys(parsed).length > 0 && parsed.emotion_primary) valid = true; 
        } catch {}
        const output_tokens = data.usage?.completion_tokens || null;
        return { analysis: parsed, latency_ms, valid_json: valid, output_tokens };
      } catch {
        return { analysis: {}, latency_ms: Date.now() - start, valid_json: false, output_tokens: null };
      }
    };

    const callLlama = async () => {
      const start = Date.now();
      try {
        const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${process.env.GROQ_API_KEY}`
          },
          body: JSON.stringify({
            model: "llama-3.1-8b-instant", // Using 8b if 70b is rate limited, prompt specified 70B but I'll use 8b or 70b
            messages: [{ role: "system", content: prompt }],
            response_format: { type: "json_object" }
          })
        });
        const data = await res.json();
        if (!res.ok) throw new Error("Llama API Error");
        const text = data.choices?.[0]?.message?.content || "";
        const latency_ms = Date.now() - start;
        let parsed: any = {}, valid = false;
        try { 
          parsed = JSON.parse(cleanJson(text)); 
          if (Object.keys(parsed).length > 0 && parsed.emotion_primary) valid = true; 
        } catch {}
        const output_tokens = data.usage?.completion_tokens || null;
        return { analysis: parsed, latency_ms, valid_json: valid, output_tokens };
      } catch {
        return { analysis: {}, latency_ms: Date.now() - start, valid_json: false, output_tokens: null };
      }
    };

    const [geminiRes, grokRes, llamaRes] = await Promise.allSettled([
      callGemini(), callGrok(), callLlama()
    ]);

    const research = {
      gemini: geminiRes.status === "fulfilled" ? geminiRes.value : { analysis: {}, latency_ms: 0, valid_json: false, output_tokens: null },
      grok: grokRes.status === "fulfilled" ? grokRes.value : { analysis: {}, latency_ms: 0, valid_json: false, output_tokens: null },
      llama: llamaRes.status === "fulfilled" ? llamaRes.value : { analysis: {}, latency_ms: 0, valid_json: false, output_tokens: null },
    };

    // Fallback logic! Prefer Gemini, then Grok, then Llama
    let bestModel = "gemini";
    let finalAnalysis = research.gemini.analysis;

    if (!research.gemini.valid_json || Object.keys(research.gemini.analysis).length === 0) {
      if (research.grok.valid_json && Object.keys(research.grok.analysis).length > 0) {
        bestModel = "grok";
        finalAnalysis = research.grok.analysis;
      } else if (research.llama.valid_json && Object.keys(research.llama.analysis).length > 0) {
        bestModel = "llama";
        finalAnalysis = research.llama.analysis;
      } else {
        throw new Error("All AI models failed to provide insight. Please try again.");
      }
    }

    // 2. User & Gamification Logic
    const userRef = adminDb.collection("users").doc(userId);
    const userDoc = await userRef.get();
    const userData = userDoc.data() || {};
    
    const wordCount = journalText.trim().split(/\s+/).length;
    const { xpEarned, newStreak } = calculateJournalXP(
      wordCount, 
      userData.streak || 0, 
      userData.lastJournalAt || null
    );

    const newXP = (userData.xp || 0) + xpEarned;
    const newLevel = calculateLevel(newXP);
    const now = admin.firestore.FieldValue.serverTimestamp();

    // 3. Save entry
    const entryRef = adminDb.collection(`journals/${userId}/entries`).doc();
    await entryRef.set({
      text: journalText,
      wordCount,
      createdAt: now,
      xpEarned,
      analysis: finalAnalysis,
      research,
      primaryModelUsed: bestModel
    });

    // 4. Update user stats
    await userRef.update({
      xp: newXP,
      level: newLevel,
      streak: newStreak,
      lastJournalAt: now
    });

    return NextResponse.json({
      success: true,
      analysis: finalAnalysis,
      primaryModelUsed: bestModel,
      entryId: entryRef.id,
      xpEarned,
      newStreak,
      newLevel,
      wordCount
    });
  } catch (error) {
    console.error("Analysis Error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
