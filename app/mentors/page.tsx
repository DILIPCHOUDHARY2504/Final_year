"use client";

import { useEffect, useState } from "react";
import { auth, db } from "@/lib/firebase";
import { onAuthStateChanged, User as FirebaseUser } from "firebase/auth";
import { collection, query, where, getDocs, doc, getDoc, updateDoc, onSnapshot, addDoc, serverTimestamp } from "firebase/firestore";
import { User, Booking } from "@/lib/types";
import { motion, AnimatePresence } from "framer-motion";
import { Star, MessageSquare, Video, CheckCircle, XCircle, Compass, UserCircle } from "lucide-react";
import toast from "react-hot-toast";

// --- STUDENT VIEW COMPONENT ---
function StudentDiscoveryGrid({ user, userData }: { user: FirebaseUser, userData: User }) {
  const [mentors, setMentors] = useState<(User & {id: string})[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [activeTab, setActiveTab] = useState<"discover" | "my_sessions">("discover");
  
  // Booking Modal State
  const [selectedMentor, setSelectedMentor] = useState<(User & {id: string}) | null>(null);
  const [pitchMessage, setPitchMessage] = useState("");
  const [bookingLoading, setBookingLoading] = useState(false);

  // Rating Modal State
  const [ratingTarget, setRatingTarget] = useState<Booking | null>(null);
  const [ratingStars, setRatingStars] = useState(5);
  const [ratingFeedback, setRatingFeedback] = useState("");

  useEffect(() => {
    // Fetch all mentors
    const fetchMentors = async () => {
      const q = query(collection(db, "users"), where("role", "==", "mentor"));
      const snap = await getDocs(q);
      const m = snap.docs.map(d => ({ id: d.id, ...d.data() })) as (User & {id:string})[];
      setMentors(m);
    };
    fetchMentors();

    // Listen to my bookings
    const bq = query(collection(db, "bookings"), where("studentId", "==", user.uid));
    const unsub = onSnapshot(bq, (snap) => {
      setBookings(snap.docs.map(d => ({ id: d.id, ...d.data() })) as Booking[]);
    });

    return () => unsub();
  }, [user.uid]);

  const handleBook = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedMentor || !pitchMessage.trim()) return;
    setBookingLoading(true);

    try {
      await addDoc(collection(db, "bookings"), {
        studentId: user.uid,
        studentName: userData.displayName,
        mentorId: selectedMentor.id,
        status: "pending",
        message: pitchMessage,
        createdAt: serverTimestamp()
      });
      toast.success(`Request sent to ${selectedMentor.displayName}`);
      setSelectedMentor(null);
      setPitchMessage("");
      setActiveTab("my_sessions");
    } catch {
      toast.error("Failed to book session.");
    } finally {
      setBookingLoading(false);
    }
  };

  const handleSubmitRating = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!ratingTarget) return;

    try {
      // 1. Mark booking as completed with rating
      await updateDoc(doc(db, "bookings", ratingTarget.id!), {
        studentRating: ratingStars,
        studentFeedback: ratingFeedback
      });

      // 2. Fetch mentor's current profile to update aggregate stats
      const mentorRef = doc(db, "users", ratingTarget.mentorId);
      const mSnap = await getDoc(mentorRef);
      if (mSnap.exists()) {
        const mData = mSnap.data() as User;
        const currentRating = mData.mentorProfile?.rating || 5;
        const currentReviews = mData.mentorProfile?.reviews || 0;
        
        const newReviews = currentReviews + 1;
        const newRating = ((currentRating * currentReviews) + ratingStars) / newReviews;

        await updateDoc(mentorRef, {
          "mentorProfile.rating": newRating,
          "mentorProfile.reviews": newReviews
        });
      }

      toast.success("Thank you for your feedback!");
      setRatingTarget(null);
    } catch {
      toast.error("Failed to submit rating.");
    }
  };

  return (
    <div className="w-full">
      {/* Tabs */}
      <div className="flex items-center gap-4 border-b border-ethereal-border px-6 py-4">
        <button onClick={() => setActiveTab("discover")} className={`font-serif text-lg transition-colors ${activeTab === 'discover' ? 'text-white border-b-2 border-ethereal-primary' : 'text-ethereal-muted hover:text-white'}`}>
          Discover Mentors
        </button>
        <button onClick={() => setActiveTab("my_sessions")} className={`font-serif text-lg transition-colors ${activeTab === 'my_sessions' ? 'text-white border-b-2 border-ethereal-primary' : 'text-ethereal-muted hover:text-white'}`}>
          My Sessions <span className="ml-2 px-2 py-0.5 bg-ethereal-primary/20 text-ethereal-primary rounded-full text-xs">{bookings.length}</span>
        </button>
      </div>

      <div className="p-6">
        {activeTab === "discover" ? (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            {mentors.map(mentor => (
              <div key={mentor.id} className="glass-card p-6 border-l-2 border-ethereal-primary relative group hover:-translate-y-1 transition-transform">
                <div className="flex justify-between items-start mb-4">
                  <div className="flex items-center gap-4">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    {mentor.avatar ? <img src={mentor.avatar} alt="pf" className="w-14 h-14 rounded-full object-cover" /> : <UserCircle className="w-14 h-14 text-ethereal-muted" />}
                    <div>
                      <h3 className="text-xl font-serif text-white">{mentor.displayName}</h3>
                      <div className="flex items-center gap-1 text-yellow-400 text-sm mt-1">
                        <Star className="w-4 h-4 fill-current" />
                        <span>{mentor.mentorProfile?.rating?.toFixed(1) || "5.0"}</span>
                        <span className="text-ethereal-muted">({mentor.mentorProfile?.reviews || 0} reviews)</span>
                      </div>
                    </div>
                  </div>
                  {mentor.mentorProfile?.active && <span className="w-3 h-3 rounded-full bg-green-500 shadow-[0_0_10px_rgba(34,197,94,0.5)]" title="Accepting bookings" />}
                </div>

                <div className="flex flex-wrap gap-2 mb-4">
                  {(mentor.mentorProfile?.tags || ["General Guidance"]).map(tag => (
                    <span key={tag} className="px-3 py-1 rounded-full bg-ethereal-primary/10 text-ethereal-primary text-xs border border-ethereal-primary/20">{tag}</span>
                  ))}
                </div>

                <p className="text-sm text-ethereal-muted line-clamp-3 mb-6">
                  {mentor.mentorProfile?.bio || "A dedicated mentor ready to guide you on your wellness journey."}
                </p>

                <button 
                  onClick={() => setSelectedMentor(mentor)}
                  className="w-full py-3 rounded-xl bg-white/5 border border-white/10 text-white font-medium hover:bg-white/10 hover:border-ethereal-primary/50 transition-colors flex items-center justify-center gap-2"
                >
                  <MessageSquare className="w-4 h-4" /> Request Mentorship
                </button>
              </div>
            ))}
          </div>
        ) : (
          <div className="space-y-4">
             {bookings.length === 0 ? (
               <div className="text-center py-20 text-ethereal-muted">You have no active mentorship requests.</div>
             ) : (
               bookings.map(b => (
                 <div key={b.id} className="glass-card p-6 flex flex-col md:flex-row items-center gap-6 justify-between border-l-2 border-ethereal-border">
                   <div className="flex-1">
                     <div className="flex items-center gap-3 mb-2">
                       <span className={`px-3 py-1 rounded-full text-xs font-medium uppercase tracking-wider ${
                         b.status === 'accepted' ? 'bg-green-500/20 text-green-400 border border-green-500/30' :
                         b.status === 'declined' ? 'bg-red-500/20 text-red-400 border border-red-500/30' :
                         b.status === 'completed' ? 'bg-purple-500/20 text-purple-400 border border-purple-500/30' :
                         'bg-yellow-500/20 text-yellow-400 border border-yellow-500/30'
                       }`}>
                         {b.status}
                       </span>
                       <span className="text-sm text-ethereal-muted">Requested on {new Date(b.createdAt?.seconds * 1000).toLocaleDateString()}</span>
                     </div>
                     <p className="text-white">Mentor ID: {b.mentorId} (View logic coming)</p>
                     <p className="text-sm text-ethereal-muted mt-2 italic border-l-2 border-white/10 pl-3">&quot;{b.message}&quot;</p>
                   </div>
                   
                   {/* Call to Actions for Bookings */}
                   {b.status === 'accepted' && b.meetingLink && (
                     <div className="flex flex-col items-end gap-2">
                       <p className="text-sm text-ethereal-primary">Scheduled: {b.meetingTime}</p>
                       <a href={b.meetingLink} target="_blank" rel="noreferrer" className="flex items-center gap-2 px-6 py-3 bg-ethereal-primary/20 text-ethereal-primary rounded-xl hover:bg-ethereal-primary hover:text-ethereal-dark transition-colors">
                         <Video className="w-5 h-5" /> Join Session
                       </a>
                     </div>
                   )}

                   {b.status === 'completed' && !b.studentRating && (
                     <button onClick={() => setRatingTarget(b)} className="px-6 py-3 bg-yellow-500/20 text-yellow-400 border border-yellow-500/30 rounded-xl hover:bg-yellow-500 hover:text-black transition-colors flex items-center gap-2">
                       <Star className="w-4 h-4 fill-current" /> Leave Feedback
                     </button>
                   )}
                 </div>
               ))
             )}
          </div>
        )}
      </div>

      {/* Request Modal */}
      <AnimatePresence>
        {selectedMentor && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} className="glass-card max-w-lg w-full p-8 relative">
               <button onClick={() => setSelectedMentor(null)} className="absolute top-4 right-4 text-ethereal-muted hover:text-white"><XCircle className="w-6 h-6" /></button>
               <h2 className="text-2xl font-serif text-white mb-2">Request Session</h2>
               <p className="text-sm text-ethereal-muted mb-6">Pitch your goal to <span className="text-ethereal-primary">{selectedMentor.displayName}</span>.</p>
               
               <form onSubmit={handleBook} className="space-y-4">
                 <textarea
                   required
                   value={pitchMessage}
                   onChange={e => setPitchMessage(e.target.value)}
                   rows={4}
                   placeholder="Hi! I'm struggling with exam anxiety and would love some guidance..."
                   className="w-full bg-black/40 border border-white/10 rounded-xl p-4 text-white placeholder:text-white/30 focus:border-ethereal-primary outline-none transition-colors resize-none"
                 />
                 <button type="submit" disabled={bookingLoading} className="w-full py-3 bg-ethereal-primary text-ethereal-dark font-bold rounded-xl hover:opacity-90 transition-opacity">
                   {bookingLoading ? "Sending Ping..." : "Send Request"}
                 </button>
               </form>
            </motion.div>
          </div>
        )}

        {/* Rating Modal */}
        {ratingTarget && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} className="glass-card max-w-lg w-full p-8 relative">
               <button onClick={() => setRatingTarget(null)} className="absolute top-4 right-4 text-ethereal-muted hover:text-white"><XCircle className="w-6 h-6" /></button>
               <h2 className="text-2xl font-serif text-white mb-2">Rate Your Experience</h2>
               
               <form onSubmit={handleSubmitRating} className="space-y-6 mt-6">
                 
                 <div className="flex justify-center gap-2">
                   {[1,2,3,4,5].map(star => (
                     <button type="button" key={star} onClick={() => setRatingStars(star)} className="focus:outline-none transition-transform hover:scale-110">
                       <Star className={`w-10 h-10 ${star <= ratingStars ? 'fill-yellow-400 text-yellow-400 drop-shadow-[0_0_10px_rgba(250,204,21,0.5)]' : 'text-ethereal-muted'}`} />
                     </button>
                   ))}
                 </div>

                 <textarea
                   value={ratingFeedback}
                   onChange={e => setRatingFeedback(e.target.value)}
                   rows={3}
                   placeholder="(Optional) How did the mentor help you?"
                   className="w-full bg-black/40 border border-white/10 rounded-xl p-4 text-white placeholder:text-white/30 focus:border-ethereal-primary outline-none transition-colors resize-none"
                 />
                 <button type="submit" className="w-full py-3 bg-yellow-400 text-black font-bold rounded-xl hover:opacity-90 transition-opacity">
                   Submit Rating
                 </button>
               </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

// --- MENTOR VIEW COMPONENT ---
function MentorDashboard({ user, userData }: { user: FirebaseUser, userData: User }) {
  const [inbox, setInbox] = useState<Booking[]>([]);
  const [activeTab, setActiveTab] = useState<"inbox" | "profile">("inbox");
  
  // Profile Form
  const [bio, setBio] = useState(userData.mentorProfile?.bio || "");
  const [tagsStr, setTagsStr] = useState((userData.mentorProfile?.tags || []).join(", "));
  const [isActive, setIsActive] = useState(userData.mentorProfile?.active ?? true);

  // Accept Modal
  const [acceptTarget, setAcceptTarget] = useState<Booking | null>(null);
  const [meetLink, setMeetLink] = useState("");
  const [meetTime, setMeetTime] = useState("");

  useEffect(() => {
    const q = query(collection(db, "bookings"), where("mentorId", "==", user.uid));
    const unsub = onSnapshot(q, (snap) => {
      // Sort in JS to avoid index requirement
      const b = snap.docs.map(d => ({id: d.id, ...d.data()})) as Booking[];
      b.sort((x, y) => (y.createdAt?.seconds || 0) - (x.createdAt?.seconds || 0));
      setInbox(b);
    });
    return () => unsub();
  }, [user.uid]);

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await updateDoc(doc(db, "users", user.uid), {
        mentorProfile: {
          ...userData.mentorProfile,
          bio,
          tags: tagsStr.split(",").map(s => s.trim()).filter(Boolean),
          active: isActive,
          rating: userData.mentorProfile?.rating || 5,
          reviews: userData.mentorProfile?.reviews || 0
        }
      });
      toast.success("Mentor profile updated globally.");
    } catch {
      toast.error("Failed to update profile.");
    }
  };

  const handleAction = async (bookingId: string, status: "declined" | "completed") => {
    try {
      await updateDoc(doc(db, "bookings", bookingId), { status });
      toast.success(`Booking ${status}`);
    } catch {
      toast.error("Action failed.");
    }
  };

  const handleAccept = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!acceptTarget || !meetLink || !meetTime) return;

    try {
      await updateDoc(doc(db, "bookings", acceptTarget.id!), {
        status: "accepted",
        meetingLink: meetLink,
        meetingTime: meetTime
      });
      toast.success("Meeting Scheduled!");
      setAcceptTarget(null);
      setMeetLink("");
      setMeetTime("");
    } catch {
      toast.error("Failed to schedule.");
    }
  };

  return (
    <div className="w-full">
      <div className="flex items-center justify-between border-b border-ethereal-border px-6 py-4">
        <div className="flex items-center gap-4">
          <button onClick={() => setActiveTab("inbox")} className={`font-serif text-lg transition-colors ${activeTab === 'inbox' ? 'text-white border-b-2 border-ethereal-primary' : 'text-ethereal-muted hover:text-white'}`}>
            Operations Inbox <span className="ml-2 px-2 py-0.5 bg-red-500/20 text-red-500 rounded-full text-xs">{inbox.filter(b=>b.status==='pending').length}</span>
          </button>
          <button onClick={() => setActiveTab("profile")} className={`font-serif text-lg transition-colors ${activeTab === 'profile' ? 'text-white border-b-2 border-ethereal-primary' : 'text-ethereal-muted hover:text-white'}`}>
            My Listing
          </button>
        </div>
        <div className="flex items-center gap-2 text-sm">
           <span className="text-ethereal-muted">Overall Rating:</span>
           <Star className="w-4 h-4 text-yellow-400 fill-current" />
           <span className="text-white font-bold">{userData.mentorProfile?.rating?.toFixed(1) || "5.0"}</span>
        </div>
      </div>

      <div className="p-6">
        {activeTab === "inbox" ? (
          <div className="space-y-6">
            {inbox.length === 0 ? (
               <div className="text-center py-20 text-ethereal-muted">Your inbox is empty. Waiting for student requests...</div>
            ) : (
               inbox.map(b => (
                 <div key={b.id} className={`glass-card p-6 border-l-4 ${b.status === 'pending' ? 'border-yellow-500' : b.status === 'accepted' ? 'border-green-500' : 'border-ethereal-border'}`}>
                    <div className="flex justify-between items-start mb-4">
                       <div>
                         <h3 className="text-lg font-bold text-white flex items-center gap-2"><UserCircle className="w-5 h-5 text-ethereal-primary"/> {b.studentName}</h3>
                         <p className="text-xs text-ethereal-muted mt-1">Requested {new Date(b.createdAt?.seconds * 1000).toLocaleString()}</p>
                       </div>
                       <span className="px-3 py-1 rounded-full bg-white/5 text-xs uppercase tracking-widest text-white/60">{b.status}</span>
                    </div>

                    <div className="bg-black/30 p-4 rounded-xl border border-white/5 mb-6">
                      <p className="text-sm text-ethereal-text leading-relaxed whitespace-pre-wrap">{b.message}</p>
                    </div>

                    {/* Pre-Meet Details */}
                    {b.status === 'accepted' && (
                      <div className="mb-6 flex gap-4 p-4 rounded-xl bg-ethereal-primary/10 border border-ethereal-primary/20">
                         <div className="flex flex-col">
                            <span className="text-xs uppercase text-ethereal-muted mb-1">Meeting Link</span>
                            <a href={b.meetingLink} target="_blank" rel="noreferrer" className="text-ethereal-primary font-mono text-sm hover:underline">{b.meetingLink}</a>
                         </div>
                         <div className="flex flex-col">
                            <span className="text-xs uppercase text-ethereal-muted mb-1">Time</span>
                            <span className="text-white text-sm">{b.meetingTime}</span>
                         </div>
                      </div>
                    )}

                    {/* Action Controls */}
                    <div className="flex gap-3">
                      {b.status === 'pending' && (
                        <>
                          <button onClick={() => setAcceptTarget(b)} className="px-6 py-2 bg-ethereal-primary text-ethereal-dark font-bold rounded-lg hover:opacity-90 transition">Accept Request</button>
                          <button onClick={() => handleAction(b.id!, 'declined')} className="px-6 py-2 bg-red-500/20 text-red-400 border border-red-500/30 rounded-lg hover:bg-red-500/30 transition">Decline</button>
                        </>
                      )}
                      {b.status === 'accepted' && (
                        <button onClick={() => handleAction(b.id!, 'completed')} className="px-6 py-2 bg-purple-500/20 text-purple-400 border border-purple-500/30 rounded-lg hover:bg-purple-500/30 transition ml-auto flex items-center gap-2">
                           <CheckCircle className="w-4 h-4"/> Mark Session as Completed
                        </button>
                      )}
                      
                      {b.status === 'completed' && b.studentRating && (
                         <div className="ml-auto flex items-center gap-3 px-4 py-2 bg-yellow-500/10 border border-yellow-500/20 rounded-xl">
                            <span className="text-xs text-yellow-500 uppercase">Received Rating:</span>
                            <div className="flex text-yellow-400"><Star className="w-4 h-4 fill-current"/> <span className="ml-1 font-bold text-sm">{b.studentRating}</span></div>
                            <span className="text-xs text-ethereal-muted italic">&quot;{b.studentFeedback}&quot;</span>
                         </div>
                      )}
                    </div>
                 </div>
               ))
            )}
          </div>
        ) : (
          <div className="max-w-2xl glass-card p-8">
            <h2 className="text-2xl font-serif text-white mb-6">Public Listing Editor</h2>
            <form onSubmit={handleUpdateProfile} className="space-y-6">
               <div>
                  <label className="block text-sm text-ethereal-muted mb-2">Display Name</label>
                  <input disabled value={userData.displayName} className="w-full bg-black/20 border border-white/5 rounded-xl px-4 py-3 text-white/50 cursor-not-allowed" />
               </div>
               
               <div>
                  <label className="block text-sm text-ethereal-muted mb-2">Biography & Experience</label>
                  <textarea 
                    value={bio} onChange={e=>setBio(e.target.value)} required rows={4} 
                    className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white focus:border-ethereal-primary outline-none transition resize-none"
                    placeholder="Licensed therapist with 5 years experience in academic pressure..."
                  />
               </div>

               <div>
                  <label className="block text-sm text-ethereal-muted mb-2">Specialization Tags (comma separated)</label>
                  <input 
                    value={tagsStr} onChange={e=>setTagsStr(e.target.value)} 
                    className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white focus:border-ethereal-primary outline-none transition"
                    placeholder="Anxiety, Pre-Med, Burnout"
                  />
               </div>

               <div className="flex items-center gap-3 p-4 bg-white/5 rounded-xl border border-white/10">
                  <input type="checkbox" id="activeToggle" checked={isActive} onChange={e=>setIsActive(e.target.checked)} className="w-5 h-5 accent-ethereal-primary" />
                  <label htmlFor="activeToggle" className="text-white cursor-pointer select-none">Currently Accepting New Bookings</label>
               </div>

               <button type="submit" className="w-full py-4 bg-ethereal-primary text-ethereal-dark font-bold rounded-xl hover:opacity-90 transition">
                 Sync Live Profile
               </button>
            </form>
          </div>
        )}
      </div>

      {/* Accept Scheduling Modal */}
      <AnimatePresence>
        {acceptTarget && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} className="glass-card max-w-lg w-full p-8 relative">
               <button onClick={() => setAcceptTarget(null)} className="absolute top-4 right-4 text-ethereal-muted hover:text-white"><XCircle className="w-6 h-6" /></button>
               <h2 className="text-2xl font-serif text-white mb-2">Schedule Session</h2>
               <p className="text-sm text-ethereal-muted mb-6">Confirm booking for <span className="text-ethereal-primary">{acceptTarget.studentName}</span>.</p>
               
               <form onSubmit={handleAccept} className="space-y-4">
                 <div>
                   <label className="block text-xs uppercase text-ethereal-muted mb-2 tracking-wider">Secure Meeting Link</label>
                   <input required type="url" value={meetLink} onChange={e => setMeetLink(e.target.value)} placeholder="https://meet.google.com/xyz-abcd-xyz" className="w-full bg-black/40 border border-white/10 rounded-xl p-4 text-white focus:border-ethereal-primary outline-none transition-colors" />
                 </div>
                 <div>
                   <label className="block text-xs uppercase text-ethereal-muted mb-2 tracking-wider">Date & Time Proposal</label>
                   <input required type="text" value={meetTime} onChange={e => setMeetTime(e.target.value)} placeholder="Thursday, Oct 12 at 4:00 PM EST" className="w-full bg-black/40 border border-white/10 rounded-xl p-4 text-white focus:border-ethereal-primary outline-none transition-colors" />
                 </div>
                 <button type="submit" className="w-full py-3 mt-4 bg-ethereal-primary text-ethereal-dark font-bold rounded-xl hover:opacity-90 transition-opacity">
                   Dispatch Confirmation
                 </button>
               </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}


// --- MAIN ROUTER COMPONENT ---
export default function MentorsPage() {
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [userData, setUserData] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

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

  if (loading) return null;
  if (!user || !userData) return (
     <div className="min-h-screen bg-ethereal-dark md:pl-[240px] flex items-center justify-center">
        <p className="text-ethereal-muted">Please log in to access the Mentorship Hub.</p>
     </div>
  );

  return (
    <div className="min-h-screen bg-ethereal-dark md:pl-[240px] pb-24">
       {/* Dynamic Role Routing */}
       <div className="max-w-6xl mx-auto pt-8">
          <header className="px-6 mb-8">
             <div className="flex items-center gap-3 text-ethereal-primary uppercase tracking-widest text-xs font-medium mb-2">
                <Compass className="w-4 h-4" /> Mentorship Network
             </div>
             <h1 className="text-4xl font-serif text-white">
               {userData.role === 'mentor' ? "Sanctuary Guidance Core" : "The Guides Array"}
             </h1>
             <p className="text-ethereal-muted mt-2">
               {userData.role === 'mentor' 
                 ? "Manage your active operations and pending student pitches." 
                 : "Connect anonymously with verified academic therapists and experienced career guides."}
             </p>
          </header>

          {userData.role === 'mentor' ? (
             <MentorDashboard user={user} userData={userData} />
          ) : (
             <StudentDiscoveryGrid user={user} userData={userData} />
          )}
       </div>
    </div>
  );
}
