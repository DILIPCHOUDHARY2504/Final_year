import { HelpCircle } from "lucide-react";

export default function SupportPage() {
  return (
    <div className="min-h-screen bg-ethereal-dark pt-24 px-6 md:pl-[240px] flex flex-col items-center justify-center text-center">
      <HelpCircle className="w-16 h-16 text-ethereal-muted mb-6 opacity-50 absolute mix-blend-screen animate-pulse" />
      <h1 className="text-4xl font-serif text-white mb-4 relative z-10">University Counseling Gateway</h1>
      <p className="text-ethereal-muted text-lg max-w-md relative z-10">
        This module is currently awaiting synthesis. It will soon provide direct, anonymous routing to the university&apos;s emergency counseling hotlines.
      </p>
    </div>
  );
}
