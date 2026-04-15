import { Timestamp } from "firebase/firestore";

export const calculateJournalXP = (wordCount: number, currentStreak: number, lastJournalAt: Timestamp | null | { toDate?: () => Date }) => {
  let xp = 50; // Base XP for submitting
  
  if (wordCount > 200) {
    xp += 20; // 20 XP bonus
  }

  let newStreak = currentStreak;
  const now = new Date();
  // Strip time for day comparison
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());

  if (lastJournalAt) {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const lastDate = lastJournalAt.toDate ? lastJournalAt.toDate() : new Date(lastJournalAt as any);
    const lastStart = new Date(lastDate.getFullYear(), lastDate.getMonth(), lastDate.getDate());
    
    const msDiff = todayStart.getTime() - lastStart.getTime();
    const daysDiff = Math.floor(msDiff / (1000 * 60 * 60 * 24));
    
    if (daysDiff === 1) {
      newStreak += 1;
      xp += 30; // Daily streak kept
    } else if (daysDiff === 0) {
      // Same day, no streak change, no daily extra xp
    } else {
      newStreak = 1; // Gap > 1 day, reset streak
    }
  } else {
    newStreak = 1; // First journal entry ever
  }

  // 7-day streak milestone
  if (newStreak % 7 === 0 && newStreak > 0) {
    xp += 100;
  }

  return { xpEarned: xp, newStreak };
};

export const calculateLevel = (currentXP: number) => {
  if (currentXP < 300) return 1;
  if (currentXP < 700) return 2;
  if (currentXP < 1200) return 3;
  if (currentXP < 1800) return 4;
  return 5;
};

export const levelTitles: Record<number, string> = {
  1: "Initiate",
  2: "Wanderer",
  3: "Seeker",
  4: "Guide",
  5: "Awakened Spirit"
};
