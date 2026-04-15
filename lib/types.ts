import { Timestamp } from "firebase/firestore";

export type Role = "student" | "mentor";

export interface UserPreferences {
  reminderTime: string;
  anonymous: boolean;
  theme: "light" | "dark";
  journalGoal: string;
  motivation?: string;
  frequency?: string;
}

export interface User {
  id?: string;
  displayName: string;
  email: string;
  role: Role;
  avatar: string;
  xp: number;
  level: number;
  streak: number;
  lastJournalAt: Timestamp | null;
  onboardingComplete: boolean;
  agreedToRules?: boolean;
  preferences: UserPreferences;
  mentorProfile?: {
    bio: string;
    tags: string[];
    qualifications?: string[];
    age?: string;
    gender?: string;
    rating: number;
    reviews: number;
    active: boolean;
  };
  createdAt: Timestamp;
}

export interface Analysis {
  emotion_primary: string;
  emotion_secondary: string[];
  emotion_intensity: number;
  stress_level: number;
  stress_type: "academic" | "social" | "burnout" | "internal" | "none";
  cognitive_patterns: string[];
  triggers: string[];
  behaviors: string[];
  growth_signal: string;
  summary: string;
  followup_question: string;
}

export interface ModelResearch {
  analysis: unknown; // Ideally Partial<Analysis> or similar
  latency_ms: number;
  valid_json: boolean;
}

export interface JournalEntry {
  id?: string;
  text: string;
  wordCount: number;
  createdAt: Timestamp;
  xpEarned: number;
  analysis: Analysis;
  research: {
    gemini: ModelResearch;
    grok: ModelResearch;
    llama: ModelResearch;
    primary_model: "gemini";
  };
}

export interface ChatMessage {
  id?: string;
  role: "user" | "assistant";
  content: string;
  createdAt: Timestamp;
}

export interface CommunityMessage {
  id?: string;
  userId: string;
  displayName: string;
  avatar: string;
  content: string;
  roomId: string;
  anonymous: boolean;
  reports?: number;
  deleted?: boolean;
  reactions?: Record<string, number>; // e.g., { '❤️': 5, '🤝': 2 }
  createdAt: Timestamp;
}

export interface FocusSession {
  id?: string;
  type: "study" | "meditation" | "reading";
  duration: number; // in minutes
  completed: boolean;
  xpEarned: number;
  createdAt: Timestamp;
}

export interface Mentor {
  id?: string;
  userId: string;
  displayName: string;
  specialization: string[];
  bio: string;
  available: boolean;
  rating: number;
  reviewCount: number;
}

export interface Booking {
  id?: string;
  studentId: string;
  studentName: string;
  mentorId: string;
  status: "pending" | "accepted" | "declined" | "completed";
  message: string;
  meetingLink?: string;
  meetingTime?: string;
  chatLog?: { senderId: string; senderName: string; text: string; time: Timestamp }[];
  studentRating?: number;
  studentFeedback?: string;
  createdAt: Timestamp;
}
