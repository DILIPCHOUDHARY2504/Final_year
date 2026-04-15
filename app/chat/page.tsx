"use client";

import { useState, useEffect, useRef } from "react";
import { onAuthStateChanged, User } from "firebase/auth";
import { auth, db } from "@/lib/firebase";
import { collection, query, orderBy, onSnapshot, Timestamp } from "firebase/firestore";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { Send, Sparkles, MessageCircle, Heart, Shield } from "lucide-react";
import toast from "react-hot-toast";

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  createdAt: any;
}

export default function ChatPage() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  
  const router = useRouter();
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // 1. Auth Sync
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (currentUser) => {
      if (!currentUser) {
        router.push("/auth");
      } else {
        setUser(currentUser);
      }
      setLoading(false);
    });
    return () => unsub();
  }, [router]);

  // 2. Real-time Messages Listener
  useEffect(() => {
    if (!user) return;

    const q = query(
      collection(db, "users", user.uid, "messages"),
      orderBy("createdAt", "asc")
    );

    const unsub = onSnapshot(q, (snap) => {
      const msgs = snap.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Message[];
      setMessages(msgs);
      setIsTyping(false); // Stop typing indicator if new message arrives
    });

    return () => unsub();
  }, [user]);

  // 3. Auto Scroll
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isTyping]);

  const sendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || !user || isTyping) return;

    const currentMsg = input.trim();
    setInput("");
    setIsTyping(true);

    try {
      const token = await user.getIdToken();
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          userId: user.uid,
          message: currentMsg
        })
      });

      if (!res.ok) throw new Error("Connection failed");
    } catch (err) {
      console.error(err);
      toast.error("Lost connection to the Sanctuary.");
      setIsTyping(false);
    }
  };

  if (loading || !user) {
    return (
      <div className="h-screen bg-[#050505] flex items-center justify-center">
        <motion.div 
          animate={{ scale: [1, 1.1, 1], opacity: [0.5, 1, 0.5] }}
          transition={{ duration: 2, repeat: Infinity }}
          className="w-12 h-12 rounded-full border-2 border-ethereal-primary/30 flex items-center justify-center"
        >
          <div className="w-2 h-2 rounded-full bg-ethereal-primary" />
        </motion.div>
      </div>
    );
  }

  return (
    <div className="h-screen bg-[#050505] md:pl-[240px] flex flex-col overflow-hidden">
      
      {/* Premium Header */}
      <header className="px-8 py-6 border-b border-white/5 bg-[#050505]/80 backdrop-blur-xl flex justify-between items-center z-20">
        <div>
          <div className="flex items-center gap-2 text-ethereal-primary uppercase tracking-[0.2em] text-[10px] font-black mb-1">
             <Sparkles className="w-3 h-3" /> Emotional Sanctuary
          </div>
          <h1 className="text-2xl font-serif text-white tracking-tight">MindNest Companion</h1>
        </div>
        <div className="flex gap-4">
           <div className="hidden md:flex flex-col items-end">
             <span className="text-[10px] text-ethereal-muted uppercase tracking-widest font-bold">Privacy Level</span>
             <span className="text-green-500 text-[10px] font-mono flex items-center gap-1"><Shield className="w-2 h-2" /> Military Grade E2EE</span>
           </div>
        </div>
      </header>

      {/* Chat Area */}
      <div className="flex-1 overflow-y-auto p-4 md:p-8 custom-scrollbar bg-[radial-gradient(circle_at_top_right,_var(--tw-gradient-stops))] from-ethereal-primary/5 via-transparent to-transparent">
        <div className="max-w-3xl mx-auto space-y-8 pb-12">
          
          <AnimatePresence>
            {messages.length === 0 && (
              <motion.div 
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="py-20 text-center space-y-6"
              >
                <div className="w-20 h-20 rounded-3xl bg-ethereal-primary/10 border border-ethereal-primary/20 flex items-center justify-center mx-auto shadow-2xl overflow-hidden relative group">
                   <div className="absolute inset-0 bg-gradient-to-br from-ethereal-primary/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                   <Heart className="w-10 h-10 text-ethereal-primary" />
                </div>
                <div className="max-w-md mx-auto">
                  <h2 className="text-2xl font-serif text-white mb-2 italic">
                    Hi {user.displayName?.split(' ')[0] || 'there'}, 
                  </h2>
                  <p className="text-ethereal-muted leading-relaxed">
                    I&apos;ve been reading your journals. You&apos;ve been carrying a lot lately. <br />
                    <span className="text-white font-serif mt-2 block italic text-lg opacity-80 underline decoration-ethereal-primary/30 underline-offset-4 font-normal">Want to talk about it?</span>
                  </p>
                </div>
              </motion.div>
            )}

            {messages.map((msg, i) => (
              <motion.div
                key={msg.id}
                initial={{ opacity: 0, x: msg.role === 'user' ? 20 : -20 }}
                animate={{ opacity: 1, x: 0 }}
                className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
              >
                <div className={`max-w-[85%] md:max-w-[70%] space-y-1 ${msg.role === 'user' ? 'items-end' : 'items-start'}`}>
                  <div className={`px-5 py-4 rounded-3xl shadow-2xl border ${
                    msg.role === "user" 
                    ? "bg-[#111] border-ethereal-primary/20 rounded-tr-none text-white/90" 
                    : "bg-white/5 border-white/10 rounded-tl-none text-ethereal-text"
                  }`}>
                    <p className="text-sm md:text-base leading-relaxed whitespace-pre-wrap font-sans">
                      {msg.content}
                    </p>
                  </div>
                  <span className="text-[9px] uppercase tracking-tighter text-ethereal-muted opacity-50 px-2">
                    {msg.role === 'user' ? 'You' : 'MindNest'} • {msg.createdAt ? new Date(msg.createdAt.seconds * 1000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'Just now'}
                  </span>
                </div>
              </motion.div>
            ))}

            {isTyping && (
              <motion.div 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex justify-start"
              >
                <div className="bg-white/5 border border-white/10 px-6 py-4 rounded-3xl rounded-tl-none flex gap-1.5 items-center shadow-xl">
                   <div className="w-1.5 h-1.5 rounded-full bg-ethereal-primary/60 animate-bounce [animation-delay:-0.3s]" />
                   <div className="w-1.5 h-1.5 rounded-full bg-ethereal-primary/60 animate-bounce [animation-delay:-0.15s]" />
                   <div className="w-1.5 h-1.5 rounded-full bg-ethereal-primary/60 animate-bounce" />
                </div>
              </motion.div>
            )}
          </AnimatePresence>
          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* Input Area */}
      <footer className="p-6 md:p-10 border-t border-white/5 bg-[#050505]">
        <form onSubmit={sendMessage} className="max-w-3xl mx-auto group relative">
          <div className="absolute -inset-1 bg-gradient-to-r from-ethereal-primary/20 to-ethereal-secondary/20 rounded-[2rem] blur opacity-0 group-focus-within:opacity-100 transition duration-1000 group-hover:duration-200"></div>
          <div className="relative flex items-center gap-2 bg-[#0a0a0a] border border-white/10 rounded-full pl-6 pr-2 py-2 focus-within:border-ethereal-primary/40 transition-all shadow-2xl">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Speak from your heart..."
              className="flex-1 bg-transparent py-3 text-white placeholder:text-ethereal-muted/50 focus:outline-none text-sm md:text-base"
              disabled={isTyping}
            />
            <button
              type="submit"
              disabled={!input.trim() || isTyping}
              className={`p-3.5 rounded-full transition-all duration-300 ${
                !input.trim() || isTyping 
                ? "bg-white/5 text-white/10" 
                : "bg-ethereal-primary text-white shadow-[0_0_20px_rgba(124,111,247,0.3)] hover:scale-105 active:scale-95"
              }`}
            >
              <Send className="w-4 h-4" />
            </button>
          </div>
        </form>
        <p className="text-[9px] text-center text-ethereal-muted mt-4 uppercase tracking-[0.3em] font-bold opacity-30">
          Your thoughts are safe in the Nest
        </p>
      </footer>

    </div>
  );
}
