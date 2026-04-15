import { NextResponse } from "next/server";
import { adminAuth, adminDb, admin } from "@/lib/firebase-admin";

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

    const { message, userId } = await req.json();
    if (decodedToken.uid !== userId) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    if (!message) {
      return NextResponse.json({ error: "Message required" }, { status: 400 });
    }

    // 1. Persist User Message
    const messagesRef = adminDb.collection("users").doc(userId).collection("messages");
    await messagesRef.add({
      role: "user",
      content: message,
      createdAt: admin.firestore.FieldValue.serverTimestamp()
    });

    // 2. Fetch Last 5 Journal Analyses for Context
    const journalsSnap = await adminDb
      .collection("journals")
      .doc(userId)
      .collection("entries")
      .orderBy("createdAt", "desc")
      .limit(5)
      .get();

    const historicalContext = journalsSnap.docs.map(doc => {
      const data = doc.data();
      const research = data.research?.gemini?.analysis || data.research?.llama?.analysis || {};
      return {
        emotion: research.emotion_primary || "unknown",
        stress: research.stress_level || 0,
        patterns: research.cognitive_patterns?.slice(0, 3) || []
      };
    });

    const avgStress = historicalContext.length 
      ? historicalContext.reduce((acc, curr) => acc + curr.stress, 0) / historicalContext.length 
      : 0;

    // 3. Construct System Prompt
    const contextString = JSON.stringify(historicalContext);
    const systemPrompt = `You are MindNest, a warm, emotionally intelligent AI companion for students. 
      Student's recent emotional data: ${contextString}
      
      RULES:
      - Respond in under 120 words.
      - Always acknowledge feelings first.
      - Ask at most ONE reflection question.
      - NEVER diagnose or give medical advice.
      - Current context avg stress: ${avgStress.toFixed(1)}.
      ${avgStress > 7 ? "- CRITICAL: Gently suggest speaking to a counselor since their stress has been high lately." : ""}
      - Speak directly, gently, and concisely. Use plain text only (no markdown bold/italics).`;

    // 4. Fetch Chat History for Gemini (Last 10 messages)
    const historySnap = await messagesRef.orderBy("createdAt", "desc").limit(11).get(); // 11 to exclude the one we just added? No, let's just take last 10.
    const history = historySnap.docs
      .reverse()
      .map(doc => ({
        role: doc.data().role === "assistant" ? "model" : "user",
        parts: [{ text: doc.data().content }]
      }));

    // 5. Call Gemini
    const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-latest:generateContent?key=${process.env.GEMINI_API_KEY}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [
          { role: "user", parts: [{ text: systemPrompt }] },
          ...history
        ]
      })
    });

    const data = await res.json();
    if (!res.ok) {
      console.error("Gemini API Error:", data);
      throw new Error(data.error?.message || "Gemini API error");
    }

    const aiMessage = data.candidates?.[0]?.content?.parts?.[0]?.text || "I'm listening. Tell me more.";

    // 6. Persist AI Response
    await messagesRef.add({
      role: "assistant",
      content: aiMessage,
      createdAt: admin.firestore.FieldValue.serverTimestamp()
    });

    return NextResponse.json({ success: true });

  } catch (error) {
    console.error("Chat API Error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
