import { NextResponse } from "next/server";
import { adminAuth, adminDb } from "@/lib/firebase-admin";

export async function GET(req: Request) {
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

    // STRICT ADMIN GUARD
    if (decodedToken.email !== process.env.ADMIN_EMAIL) {
      return NextResponse.json({ error: "Forbidden. Core access denied." }, { status: 403 });
    }

    // 1. Get total users
    const usersSnap = await adminDb.collection("users").count().get();
    const totalUsers = usersSnap.data().count;

    // 2. Fetch up to the 1000 latest journal entries across ALL students for performance map
    // Note: Counting across a collectionGroup requires an index, but returning a capped list is usually inherently fast and allowed without massive index builds for basic counts.
    const entriesQuery = await adminDb.collectionGroup("entries").orderBy("createdAt", "desc").limit(100).get();
    
    const totalJournalsSampled = entriesQuery.size;
    
    const emotionCounts: Record<string, number> = {};
    let totalXpAwarded = 0;

    entriesQuery.docs.forEach(doc => {
      const data = doc.data();
      const em = data.analysis?.emotion_primary || "unknown";
      emotionCounts[em] = (emotionCounts[em] || 0) + 1;
      totalXpAwarded += (data.xpEarned || 0);
    });

    let topEmotion = "Calculating...";
    let max = 0;
    for (const [em, count] of Object.entries(emotionCounts)) {
      if (count > max && em !== "unknown") {
        max = count;
        topEmotion = em;
      }
    }

    return NextResponse.json({
      success: true,
      stats: {
        totalUsers,
        totalJournalsSampled,
        topEmotion,
        averageXpPerEntry: totalJournalsSampled > 0 ? Math.round(totalXpAwarded / totalJournalsSampled) : 0
      }
    });

  } catch (error) {
    console.error("Admin API Error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
