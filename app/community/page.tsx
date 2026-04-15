"use client";

import { useState, useEffect, useRef } from "react";
import { auth, db } from "@/lib/firebase";
import { onAuthStateChanged, User as FirebaseUser } from "firebase/auth";
import { collection, query, where, onSnapshot, addDoc, updateDoc, doc, serverTimestamp, getDoc } from "firebase/firestore";
import { User, CommunityMessage } from "@/lib/types";
import { motion } from "framer-motion";
import { Send, UserCircle, AlertTriangle, ShieldCheck, Flag, Ghost } from "lucide-react";
import toast from "react-hot-toast";

const ROOMS = [
  { id: "general", name: "General Chat", icon: "💬" },
  { id: "anxiety", name: "Anxiety & Stress", icon: "🌪️" },
  { id: "depression", name: "Depression Support", icon: "🌧️" },
  { id: "relationships", name: "Relationships", icon: "🤝" },
  { id: "student", name: "Student Life", icon: "🎓" },
  { id: "career", name: "Career Talk", icon: "💼" },
  { id: "vent", name: "Vent Room", icon: "🗣️" },
  { id: "positivity", name: "Positivity Room", icon: "🌱" }
];

const EMOJIS = ["❤️", "🤝", "🌱"];

export default function CommunityPage() {
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [userData, setUserData] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  
  const [activeRoom, setActiveRoom] = useState("general");
  const [messages, setMessages] = useState<CommunityMessage[]>([]);
  const [inputText, setInputText] = useState("");
  const [isAnonymous, setIsAnonymous] = useState(false);
  
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // 1. Auth & Data Fetching
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        setUser(firebaseUser);
        const docRef = doc(db, "users", firebaseUser.uid);
        const snap = await getDoc(docRef);
        if (snap.exists()) {
          setUserData(snap.data() as User);
        }
      } else {
        setUser(null);
        setUserData(null);
      }
      setLoading(false);
    });
    return () => unsub();
  }, []);

  // 2. Real-time Message Listener
  useEffect(() => {
    if (!user || !userData?.agreedToRules) return;

    const q = query(
      collection(db, "community_messages"),
      where("roomId", "==", activeRoom)
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const oneDayAgo = Date.now() - 24 * 60 * 60 * 1000;
      
      const msgs = snapshot.docs
        .map(doc => ({ id: doc.id, ...doc.data() }) as CommunityMessage)
        .filter(m => !m.deleted && (!m.createdAt || (m.createdAt.seconds * 1000) > oneDayAgo))
        .sort((a, b) => {
           const timeA = a.createdAt?.seconds || Date.now() / 1000;
           const timeB = b.createdAt?.seconds || Date.now() / 1000;
           return timeA - timeB;
        });
      
      setMessages(msgs);
      setTimeout(() => messagesEndRef.current?.scrollIntoView({ behavior: "smooth" }), 100);
    }, (error) => {
      console.error("Firebase community listener error:", error);
    });

    return () => unsubscribe();
  }, [user, userData?.agreedToRules, activeRoom]);

  // 3. User Actions
  const handleAcceptRules = async () => {
    if (!user) return;
    try {
      await updateDoc(doc(db, "users", user.uid), { agreedToRules: true });
      setUserData(prev => prev ? { ...prev, agreedToRules: true } : null);
      toast.success("Welcome to the Anonymous Conclave");
    } catch {
      toast.error("Failed to accept rules. Please try again.");
    }
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() || !user || !userData) return;

    const text = inputText.trim();
    setInputText("");

    try {
      await addDoc(collection(db, "community_messages"), {
        userId: user.uid,
        displayName: isAnonymous ? "Wandering Soul" : (userData.displayName || "Student"),
        avatar: isAnonymous ? "" : (userData.avatar || ""),
        content: text,
        roomId: activeRoom,
        anonymous: isAnonymous,
        reports: 0,
        deleted: false,
        reactions: {},
        createdAt: serverTimestamp()
      });
    } catch {
      toast.error("Failed to send message.");
    }
  };

  const handleReact = async (msgId: string, emoji: string, currentCount: number) => {
    try {
      await updateDoc(doc(db, "community_messages", msgId), {
        [`reactions.${emoji}`]: (currentCount || 0) + 1
      });
    } catch (err) {
      console.error(err);
    }
  };

  const handleReport = async (msgId: string) => {
    try {
      // In production, also append to a 'reports' collection!
      await updateDoc(doc(db, "community_messages", msgId), {
        reports: 1 // simplifier: increment or set truthy
      });
      toast.success("Message reported to Sanctuary Admins.");
    } catch {
      toast.error("Failed to report.");
    }
  };

  const handleAdminDelete = async (msgId: string) => {
    if (user?.email !== "gamercod108@gmail.com") return;
    try {
      await updateDoc(doc(db, "community_messages", msgId), {
        deleted: true
      });
      toast.success("Message purged from existence.");
    } catch {
      toast.error("Failed to delete.");
    }
  };

  // Renders
  if (loading) return null;
  if (!user || !userData) return (
     <div className="min-h-screen bg-ethereal-dark md:pl-[240px] flex items-center justify-center">
        <p className="text-ethereal-muted">Please log in to enter the Conclave.</p>
     </div>
  );

  // Community Guidelines Wall
  if (!userData.agreedToRules) {
    return (
      <div className="min-h-screen bg-ethereal-dark md:pl-[240px] flex items-center justify-center p-6 relative">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-red-500/10 rounded-full blur-[120px] pointer-events-none" />
        
        <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="glass-card max-w-lg w-full p-10 relative z-10 border-ethereal-primary/40">
           <div className="w-16 h-16 rounded-full bg-ethereal-primary/20 flex items-center justify-center text-ethereal-primary mx-auto mb-6">
              <ShieldCheck className="w-8 h-8" />
           </div>
           <h1 className="text-3xl font-serif text-white text-center mb-6">Sanctuary Vows</h1>
           
           <div className="space-y-4 text-sm text-ethereal-muted mb-8">
              <p>Welcome to The Anonymous Conclave. To ensure this remains a place of profound safety, you must agree to the following:</p>
              <ul className="list-disc pl-5 space-y-2 text-white/80">
                 <li><span className="font-semibold text-white">Absolute Respect:</span> Bullying, hate speech, and harassment are strictly forbidden.</li>
                 <li><span className="font-semibold text-white">No Harmful Advice:</span> Do not encourage dangerous behaviors or self-harm.</li>
                 <li><span className="font-semibold text-white">Protect Identity:</span> Be incredibly careful sharing personal information. Use the Anonymous toggle when vulnerable.</li>
              </ul>
              <p className="text-xs text-red-400 mt-4 border border-red-500/20 p-3 rounded-lg bg-red-500/5">Admins actively monitor these channels. Violating the Sanctuary Vows will result in an immediate and permanent soul banishment.</p>
           </div>
           
           <button 
             onClick={handleAcceptRules}
             className="w-full py-4 rounded-xl flex items-center justify-center gap-2 bg-gradient-to-r from-ethereal-primary to-ethereal-secondary text-ethereal-dark font-bold hover:scale-[1.02] transition-transform active:scale-95"
           >
             I Accept the Vows
           </button>
        </motion.div>
      </div>
    );
  }

  const isAdmin = user.email === "gamercod108@gmail.com";

  return (
    <div className="h-screen bg-ethereal-dark md:pl-[240px] flex overflow-hidden">
      
      {/* Channels Sidebar */}
      <div className="w-64 border-r border-ethereal-border bg-ethereal-card hidden lg:flex flex-col flex-none">
         <div className="p-6 border-b border-ethereal-border">
            <h2 className="text-lg font-serif text-white">Sanctuary Rooms</h2>
            <p className="text-xs text-ethereal-muted">Select a frequency</p>
         </div>
         <div className="flex-1 overflow-y-auto p-4 space-y-2">
            {ROOMS.map(room => (
              <button
                key={room.id}
                onClick={() => setActiveRoom(room.id)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all text-left ${activeRoom === room.id ? "bg-ethereal-primary/20 text-white glow-box" : "text-ethereal-muted hover:bg-white/5 hover:text-white"}`}
              >
                <span className="text-xl">{room.icon}</span>
                <span className="font-medium text-sm">{room.name}</span>
              </button>
            ))}
         </div>
      </div>

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col relative h-full">
         
         <header className="flex-none px-6 py-4 border-b border-ethereal-border bg-ethereal-dark/80 backdrop-blur-md flex items-center justify-between">
            <div className="flex flex-col">
               <h1 className="text-xl font-serif text-white">{ROOMS.find(r => r.id === activeRoom)?.icon} {ROOMS.find(r => r.id === activeRoom)?.name}</h1>
               <span className="text-xs text-ethereal-muted">Real-time encryption enabled</span>
            </div>
            {isAdmin && <span className="px-3 py-1 bg-red-500/20 text-red-400 text-xs rounded-full border border-red-500/30 flex items-center gap-1"><ShieldCheck className="w-3 h-3"/> Admin Mode Active</span>}
         </header>

         {/* Messages Feed */}
         <div className="flex-1 overflow-y-auto p-6 space-y-6">
            {messages.length === 0 ? (
               <div className="h-full flex flex-col items-center justify-center text-ethereal-muted opacity-50">
                  <span className="text-4xl mb-4">{ROOMS.find(r => r.id === activeRoom)?.icon}</span>
                  <p>The room is quiet. Be the first to speak.</p>
               </div>
            ) : (
               messages.map(msg => {
                 const isMine = msg.userId === user.uid;
                 return (
                   <motion.div 
                     initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} 
                     key={msg.id} 
                     className={`flex gap-4 ${isMine ? "flex-row-reverse" : ""}`}
                   >
                      {/* Avatar */}
                      <div className="flex-none">
                         {msg.anonymous ? (
                           <div className="w-10 h-10 rounded-full bg-ethereal-card border border-ethereal-primary/30 flex items-center justify-center glow-box">
                              <Ghost className="w-5 h-5 text-ethereal-primary animate-pulse" />
                           </div>
                         ) : msg.avatar ? (
                           <>
                             {/* eslint-disable-next-line @next/next/no-img-element */}
                             <img src={msg.avatar} alt="P" className="w-10 h-10 rounded-full object-cover border border-white/10" />
                           </>
                         ) : (
                           <div className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center border border-white/10">
                              <UserCircle className="w-6 h-6 text-ethereal-muted" />
                           </div>
                         )}
                      </div>

                      {/* Content Bubble */}
                      <div className={`flex flex-col max-w-[70%] group ${isMine ? "items-end" : "items-start"}`}>
                         <div className="flex items-center gap-2 mb-1">
                            <span className={`text-xs font-medium ${msg.anonymous ? "text-ethereal-primary italic" : "text-ethereal-muted"}`}>
                               {msg.displayName}
                            </span>
                            <span className="text-[10px] text-ethereal-muted/50">
                               {msg.createdAt ? new Date(msg.createdAt.seconds * 1000).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}) : "Just now"}
                            </span>
                         </div>
                         
                         <div className={`p-4 rounded-2xl relative ${isMine ? "bg-ethereal-primary/20 text-white rounded-tr-sm border border-ethereal-primary/30 glow-box" : "bg-white/5 text-ethereal-text rounded-tl-sm border border-white/10"}`}>
                            <p className="whitespace-pre-wrap text-sm leading-relaxed">{msg.content}</p>
                            
                            {/* Reactions Line */}
                            {msg.reactions && Object.keys(msg.reactions).length > 0 && (
                               <div className="flex flex-wrap gap-1 mt-3">
                                  {Object.entries(msg.reactions).map(([emoji, count]) => (
                                     <button key={emoji} onClick={() => handleReact(msg.id!, emoji, count as number)} className="px-2 py-1 bg-black/30 rounded-full text-xs flex items-center gap-1 hover:bg-black/50 transition border border-white/5 text-white/80">
                                        {emoji} <span className="opacity-50">{count as number}</span>
                                     </button>
                                  ))}
                               </div>
                            )}

                            {/* Hover Actions */}
                            <div className={`absolute top-2 ${isMine ? "-left-12" : "-right-12"} opacity-0 group-hover:opacity-100 transition-opacity flex flex-col gap-1`}>
                               {EMOJIS.map(emoji => (
                                 <button key={emoji} onClick={() => handleReact(msg.id!, emoji, msg.reactions?.[emoji] || 0)} className="p-1.5 rounded-full bg-ethereal-card border border-ethereal-border hover:bg-white/10 transition hover:scale-110">
                                    <span className="text-xs">{emoji}</span>
                                 </button>
                               ))}
                               {!isMine && (
                                 <button onClick={() => handleReport(msg.id!)} className="p-1.5 rounded-full bg-ethereal-card border border-red-500/30 text-red-400 hover:bg-red-500/20 transition hover:scale-110" title="Report Message">
                                    <Flag className="w-3 h-3" />
                                 </button>
                               )}
                               {isAdmin && (
                                 <button onClick={() => handleAdminDelete(msg.id!)} className="p-1.5 rounded-full bg-ethereal-card border border-red-500/50 text-red-500 hover:bg-red-500 hover:text-white transition hover:scale-110" title="ADMIN: Delete Message">
                                    <AlertTriangle className="w-3 h-3" />
                                 </button>
                               )}
                            </div>
                         </div>
                      </div>

                   </motion.div>
                 )
               })
            )}
            <div ref={messagesEndRef} />
         </div>

         {/* Composer Box */}
         <div className="flex-none p-6 pt-2 bg-gradient-to-t from-ethereal-dark via-ethereal-dark to-transparent">
            <form onSubmit={handleSendMessage} className="max-w-4xl mx-auto flex flex-col gap-3">
               
               <div className="flex justify-between items-center px-2">
                  <label className="flex items-center gap-2 cursor-pointer group">
                     <input type="checkbox" className="hidden" checked={isAnonymous} onChange={(e) => setIsAnonymous(e.target.checked)} />
                     <div className={`w-8 h-4 rounded-full transition-colors relative ${isAnonymous ? "bg-ethereal-primary glow-box" : "bg-white/10"}`}>
                        <div className={`absolute top-0.5 left-0.5 w-3 h-3 rounded-full bg-white transition-transform ${isAnonymous ? "translate-x-4" : ""}`} />
                     </div>
                     <span className={`text-xs font-medium uppercase tracking-wider flex items-center gap-1.5 transition-colors ${isAnonymous ? "text-ethereal-primary" : "text-ethereal-muted group-hover:text-white"}`}>
                        <Ghost className="w-3 h-3" /> Post Anonymously
                     </span>
                  </label>
               </div>

               <div className="relative flex items-center gap-2">
                  {/* Mobile room selector button could go here if needed, but keeping simple */}
                  <input
                    type="text"
                    value={inputText}
                    onChange={(e) => setInputText(e.target.value)}
                    placeholder={isAnonymous ? "Whisper your thoughts..." : `Message #${ROOMS.find(r=>r.id===activeRoom)?.name}`}
                    className="w-full bg-ethereal-card border border-ethereal-border rounded-full pl-6 pr-14 py-4 text-white placeholder:text-ethereal-muted focus:outline-none focus:border-ethereal-primary focus:ring-1 focus:ring-ethereal-primary transition-all"
                  />
                  <button
                    type="submit"
                    disabled={!inputText.trim()}
                    className="absolute right-2 p-2.5 rounded-full bg-ethereal-primary/20 text-ethereal-primary hover:bg-ethereal-primary hover:text-ethereal-dark transition-colors disabled:opacity-50 disabled:hover:bg-ethereal-primary/20 disabled:hover:text-ethereal-primary"
                  >
                    <Send className="w-4 h-4" />
                  </button>
               </div>
            </form>
         </div>

      </div>
    </div>
  );
}
