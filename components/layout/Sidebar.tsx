"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { 
  LayoutDashboard, 
  BookHeart, 
  BotMessageSquare, 
  Timer, 
  UsersRound, 
  UserCircle, 
  Settings, 
  HelpCircle,
  Wind,
  ShieldCheck,
  Compass
} from "lucide-react";
import clsx from "clsx";
import { useState, useEffect } from "react";
import { onAuthStateChanged, User } from "firebase/auth";
import { auth } from "@/lib/firebase";

const navItems = [
  { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { name: "Journal", href: "/journal", icon: BookHeart },
  { name: "Mentor Hub", href: "/mentors", icon: Compass },
  { name: "Focus Zone", href: "/focus", icon: Timer },
  { name: "Community Chats", href: "/community", icon: UsersRound },
  { name: "AI Therapist", href: "/chat", icon: BotMessageSquare },
  { name: "Profile", href: "/profile", icon: UserCircle },
];

export function Sidebar() {
  const pathname = usePathname();
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
    });
    return () => unsub();
  }, []);

  // Hide sidebar on landing, auth, onboarding, and admin pages
  if (['/', '/auth', '/onboarding', '/admin'].includes(pathname)) {
    return null;
  }

  return (
    <aside className="w-[240px] fixed inset-y-0 left-0 bg-ethereal-card border-r border-ethereal-border flex flex-col justify-between py-6 z-50">
      
      {/* Top Section */}
      <div className="px-6 flex flex-col gap-8">
        {/* Logo */}
        <Link href="/dashboard" className="flex items-center gap-3 group">
          <div className="w-10 h-10 rounded-full bg-ethereal-primary/20 flex items-center justify-center text-ethereal-primary group-hover:bg-ethereal-primary/30 transition-colors">
            <span className="text-xl font-serif font-bold">M</span>
          </div>
          <div className="flex flex-col">
            <span className="text-lg font-serif font-semibold text-white leading-tight">MindNest</span>
            <span className="text-[10px] uppercase tracking-widest text-ethereal-muted">Ethereal Sanctuary</span>
          </div>
        </Link>

        {/* Navigation Links */}
        <nav className="flex flex-col gap-2">
          {navItems.map((item) => {
            const isActive = pathname.startsWith(item.href);
            const Icon = item.icon;
            
            return (
              <Link 
                key={item.name} 
                href={item.href}
                className={clsx(
                  "flex items-center gap-4 px-4 py-3 rounded-xl transition-all duration-300",
                  isActive 
                    ? "bg-ethereal-primary/10 text-ethereal-primary glow-box" 
                    : "text-ethereal-muted hover:text-white hover:bg-white/5"
                )}
              >
                <Icon className="w-5 h-5" />
                <span className="font-medium text-sm">{item.name}</span>
              </Link>
            );
          })}

          {user?.email === (process.env.NEXT_PUBLIC_ADMIN_EMAIL || process.env.ADMIN_EMAIL || "gamercod108@gmail.com") && (
            <Link 
              href="/admin"
              className={clsx(
                "flex items-center gap-4 px-4 py-3 rounded-xl transition-all duration-300 mt-4",
                pathname.startsWith("/admin")
                  ? "bg-red-500/10 text-red-400 border border-red-500/30" 
                  : "text-ethereal-muted hover:text-red-400 hover:bg-red-500/5"
              )}
            >
              <ShieldCheck className="w-5 h-5" />
              <span className="font-medium text-sm">Research Admin</span>
            </Link>
          )}

        </nav>
      </div>

      {/* Bottom Section */}
      <div className="px-6 flex flex-col gap-4">
        <Link 
          href="/focus?mode=breathe"
          className="w-full py-4 rounded-xl flex items-center justify-center gap-2 bg-gradient-to-r from-ethereal-primary to-ethereal-secondary text-ethereal-dark font-semibold shadow-[0_0_20px_rgba(155,139,244,0.3)] hover:scale-[1.02] transition-transform active:scale-95"
        >
          <Wind className="w-5 h-5" />
          Breathe Now
        </Link>
        
        <div className="flex flex-col gap-1 mt-4">
          <Link href="/settings" className="flex items-center gap-4 px-4 py-3 rounded-xl text-ethereal-muted hover:text-white hover:bg-white/5 transition-colors">
            <Settings className="w-5 h-5" />
            <span className="font-medium text-sm">Settings</span>
          </Link>
          <Link href="/support" className="flex items-center gap-4 px-4 py-3 rounded-xl text-ethereal-muted hover:text-white hover:bg-white/5 transition-colors">
            <HelpCircle className="w-5 h-5" />
            <span className="font-medium text-sm">Support</span>
          </Link>
        </div>
      </div>
      
    </aside>
  );
}
