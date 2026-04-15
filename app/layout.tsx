import type { Metadata } from "next";
import { Inter, Playfair_Display } from "next/font/google";
import "./globals.css";
import { Sidebar } from "@/components/layout/Sidebar";
import { Toaster } from "react-hot-toast";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const playfair = Playfair_Display({ subsets: ["latin"], variable: "--font-playfair" });

export const metadata: Metadata = {
  title: "MindNest | Ethereal Sanctuary",
  description: "A digital retreat for the modern soul. Practice mindfulness, track your journey, and find peace.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${inter.variable} ${playfair.variable} font-sans bg-ethereal-dark text-ethereal-text selection:bg-ethereal-primary/30`}>
        <div className="flex min-h-screen">
          <Sidebar />
          {/* Main content wrapper adjusts if sidebar is present. For simplicity, we handle padding on individual pages or a wrapper. 
              But since Sidebar is fixed, we can just add a wrapper div that adds left margin if we are not on root/auth/onboarding. 
              To do this cleanly in App Router, we usually use route groups, but here we'll just handle it dynamically. */}
          <main className="flex-1 min-h-screen overflow-x-hidden">
            {children}
          </main>
        </div>
        <Toaster 
          position="bottom-right" 
          toastOptions={{
            style: {
              background: '#1a1d2d',
              color: '#f0f0f5',
              border: '1px solid rgba(255, 255, 255, 0.1)'
            }
          }}
        />
      </body>
    </html>
  );
}
