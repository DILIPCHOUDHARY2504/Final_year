"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { BookHeart, BrainCircuit, LineChart } from "lucide-react";

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-ethereal-dark flex flex-col items-center">
      
      {/* Hero Section */}
      <section className="w-full relative flex flex-col items-center justify-center pt-32 pb-24 px-6 overflow-hidden">
        {/* Background glow effects */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-ethereal-primary/20 rounded-full blur-[120px] pointer-events-none" />
        
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="relative z-10 flex flex-col items-center text-center max-w-4xl max-w-2xl"
        >
          <div className="mb-6 inline-flex items-center gap-2 px-4 py-2 rounded-full border border-ethereal-primary/30 bg-ethereal-primary/10 text-ethereal-primary text-sm tracking-wide uppercase font-medium">
            <span>Welcome to your Sanctuary</span>
          </div>
          
          <h1 className="text-5xl md:text-7xl font-serif font-bold text-white leading-tight mb-8">
            Your mind deserves to be <span className="text-transparent bg-clip-text bg-gradient-to-r from-ethereal-primary to-ethereal-secondary">understood</span>
          </h1>
          
          <p className="text-lg md:text-xl text-ethereal-text/80 mb-12 max-w-2xl font-light leading-relaxed">
            MindNest listens to what you write and finds patterns you miss. A digital retreat for the modern soul. Practice mindfulness, track your journey, and find peace in the chaos of life.
          </p>
          
          <Link href="/auth">
            <button className="px-8 py-4 rounded-full bg-gradient-to-r from-ethereal-primary to-ethereal-secondary text-ethereal-dark font-bold text-lg shadow-[0_0_30px_rgba(155,139,244,0.4)] hover:scale-105 transition-transform duration-300">
              Start journaling free
            </button>
          </Link>
        </motion.div>
      </section>

      {/* Features Section */}
      <section className="w-full max-w-6xl px-6 py-24 z-10 relative">
        <div className="mb-16">
          <h2 className="text-3xl font-serif font-semibold text-white border-b border-ethereal-border inline-block pb-2">
            Crafted for Peace
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          
          {/* Feature 1 */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1, duration: 0.6 }}
            className="glass-card p-8 group hover:-translate-y-2 transition-transform duration-300"
          >
            <div className="w-12 h-12 rounded-xl bg-ethereal-primary/10 flex items-center justify-center mb-6 border border-ethereal-primary/20 text-ethereal-primary group-hover:scale-110 transition-transform">
              <BookHeart className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-medium text-white mb-3">Write freely</h3>
            <p className="text-ethereal-muted leading-relaxed">
              Pour out your thoughts in a private, distraction-free journal. No judgment, just pure expression and emotional release.
            </p>
          </motion.div>

          {/* Feature 2 */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2, duration: 0.6 }}
            className="glass-card p-8 group hover:-translate-y-2 transition-transform duration-300"
          >
            <div className="w-12 h-12 rounded-xl bg-ethereal-secondary/10 flex items-center justify-center mb-6 border border-ethereal-secondary/20 text-ethereal-secondary group-hover:scale-110 transition-transform">
              <BrainCircuit className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-medium text-white mb-3">Understand yourself</h3>
            <p className="text-ethereal-muted leading-relaxed">
              Our deeply empathetic AI reads between the lines, gently highlighting patterns, cognitive biases, and moments of growth.
            </p>
          </motion.div>

          {/* Feature 3 */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.3, duration: 0.6 }}
            className="glass-card p-8 group hover:-translate-y-2 transition-transform duration-300"
          >
            <div className="w-12 h-12 rounded-xl bg-pink-500/10 flex items-center justify-center mb-6 border border-pink-500/20 text-pink-400 group-hover:scale-110 transition-transform">
              <LineChart className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-medium text-white mb-3">Track your patterns</h3>
            <p className="text-ethereal-muted leading-relaxed">
              Observe your emotional landscape over time. Catch burnout before it happens and celebrate your consecutive days of calm.
            </p>
          </motion.div>

        </div>
      </section>
      
    </div>
  );
}
