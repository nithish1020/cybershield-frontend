import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldAlert, BookOpen, LayoutDashboard, ChevronRight } from 'lucide-react';

const PhishingWarning = () => {
  return (
    <div className="max-w-2xl mx-auto py-12 px-4 text-center space-y-8 animate-fade-in">
      <div className="h-16 w-16 rounded-full bg-red-500/10 border border-red-500/20 flex items-center justify-center mx-auto shadow-[0_0_20px_rgba(239,68,68,0.4)] animate-bounce">
        <ShieldAlert className="h-8 w-8 text-red-500" />
      </div>

      <div className="space-y-3">
        <h1 className="text-3xl font-extrabold text-white sm:text-4xl font-mono uppercase tracking-wide text-glow-red">
          Security Alert!
        </h1>
        <p className="text-sm text-red-400 font-mono font-bold uppercase tracking-wider">
          You just fell for a simulated phishing attack!
        </p>
      </div>

      <div className="glass-card rounded-2xl p-6 border-red-500/20 bg-red-500/5 text-left space-y-4">
        <h3 className="text-sm font-bold text-white font-mono uppercase tracking-widest border-b border-red-500/20 pb-2">
          Immediate Lesson Review
        </h3>
        
        <p className="text-xs text-slate-300 leading-relaxed">
          This was an authorized security awareness training exercise. If this had been a real attack, credentials on your workstation could have been compromised, letting malicious hackers breach the network.
        </p>

        <div className="space-y-3 pt-2">
          <p className="text-xs font-bold text-white">Always perform these checks before clicking:</p>
          <ul className="space-y-2.5 text-xs text-slate-400">
            <li className="flex items-start space-x-2">
              <span className="text-red-400 font-mono select-none font-bold shrink-0">1.</span>
              <span>
                <strong>Verify the Sender Headers</strong>: Scammers display familiar brand names but use rogue email domains. Inspect details closely.
              </span>
            </li>
            <li className="flex items-start space-x-2">
              <span className="text-red-400 font-mono select-none font-bold shrink-0">2.</span>
              <span>
                <strong>Hover Before You Click</strong>: Hover your cursor over links to inspect the actual destination URL before navigating. Watch for typosquatted domains.
              </span>
            </li>
            <li className="flex items-start space-x-2">
              <span className="text-red-400 font-mono select-none font-bold shrink-0">3.</span>
              <span>
                <strong>Guard Credentials & OTPs</strong>: Never supply passwords, MFA digits, or personal details on portals prompted by emails.
              </span>
            </li>
          </ul>
        </div>

        <div className="rounded-lg bg-[#030712]/50 p-3 text-[10px] text-slate-500 font-mono text-center border border-cyber-border">
          SECURE SCORE PENALIZED: <span className="text-red-500 font-bold">-15 STANDING XP</span>
        </div>
      </div>

      <div className="flex gap-4 max-w-md mx-auto">
        <Link
          to="/dashboard"
          className="flex-1 bg-cyber-navy/80 hover:bg-cyber-navy text-white text-xs font-bold py-3 rounded-lg border border-cyber-border transition-colors flex items-center justify-center space-x-1"
        >
          <LayoutDashboard className="h-4 w-4" />
          <span>Dashboard</span>
        </Link>
        <Link
          to="/courses"
          className="flex-1 bg-cyber-blue text-black font-bold text-xs py-3 rounded-lg shadow-neon-blue transition-transform hover:scale-102 flex items-center justify-center space-x-1"
        >
          <BookOpen className="h-4 w-4" />
          <span>Study Phishing Defense</span>
        </Link>
      </div>
    </div>
  );
};

export default PhishingWarning;
