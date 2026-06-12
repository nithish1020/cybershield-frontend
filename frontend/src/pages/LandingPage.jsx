import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldAlert, Target, Terminal, Brain, ArrowRight, CheckCircle2 } from 'lucide-react';

const LandingPage = () => {
  const token = localStorage.getItem('cybershield_token');

  const features = [
    {
      icon: Brain,
      title: 'CyberGuard AI Assistant',
      desc: 'Get immediate security feedback, suspicious message analysis, and guidance on threats from our smart security chatbot.'
    },
    {
      icon: Target,
      title: 'Phishing Sandbox Simulations',
      desc: 'Train employees with active phishing email templates and monitor click-through, report, and susceptibility analytics.'
    },
    {
      icon: Terminal,
      title: 'Cyber Curriculum LMS',
      desc: 'Interactive, structured textbooks across Beginner, Intermediate, and Advanced tiers. Earn official completion badges.'
    },
    {
      icon: ShieldAlert,
      title: 'Active Threat Reporting',
      desc: 'A direct hotline for users to submit suspicious links, malware, or screenshots. Reward reports with Security Score boosts.'
    }
  ];

  return (
    <div className="relative overflow-hidden pt-12 pb-24 sm:pt-16 sm:pb-32">
      {/* Background neon glows */}
      <div className="absolute top-1/4 left-1/2 -z-10 h-72 w-72 -translate-x-1/2 rounded-full bg-cyber-blue/10 blur-[100px]" />
      <div className="absolute top-1/2 left-1/3 -z-10 h-96 w-96 -translate-y-1/2 rounded-full bg-purple-500/5 blur-[120px]" />

      <div className="text-center">
        <div className="inline-flex items-center space-x-2 rounded-full border border-cyber-blue/30 bg-cyber-blue/5 px-3 py-1 text-xs text-cyber-blue mb-6">
          <span className="flex h-2 w-2 rounded-full bg-cyber-neonGreen animate-pulse" />
          <span className="font-mono">NEXT-GEN SECURITY AWARENESS ENGINE</span>
        </div>
        
        <h1 className="text-4xl font-extrabold tracking-tight text-white sm:text-6xl max-w-4xl mx-auto leading-tight">
          Enforce Security Awareness <br />
          <span className="bg-gradient-to-r from-cyber-blue via-teal-400 to-cyber-neonGreen bg-clip-text text-transparent text-glow-blue">
            With CyberShield AI
          </span>
        </h1>
        
        <p className="mx-auto mt-6 max-w-2xl text-lg text-slate-400 leading-relaxed">
          The ultimate enterprise training platform that combines interactive cybersecurity lessons, real-time phishing simulations, active incident reporting, and an AI-driven virtual security expert.
        </p>

        <div className="mt-10 flex items-center justify-center gap-x-6">
          {token ? (
            <Link
              to="/dashboard"
              className="group flex items-center space-x-2 rounded-lg bg-cyber-blue px-6 py-3 text-sm font-semibold text-black shadow-neon-blue transition-all hover:scale-105"
            >
              <span>Go to Command Center</span>
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Link>
          ) : (
            <>
              <Link
                to="/register"
                className="group flex items-center space-x-2 rounded-lg bg-cyber-blue px-6 py-3 text-sm font-semibold text-black shadow-neon-blue transition-all hover:scale-105"
              >
                <span>Register Workspace</span>
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </Link>
              <Link
                to="/login"
                className="rounded-lg border border-cyber-border bg-cyber-navy/40 px-6 py-3 text-sm font-semibold text-white transition-all hover:bg-cyber-navy/80"
              >
                Login
              </Link>
            </>
          )}
        </div>
      </div>

      {/* Feature Grids */}
      <div className="mx-auto mt-24 max-w-7xl px-4 sm:px-6 lg:px-8">
        <h2 className="text-center text-2xl font-bold tracking-tight text-white sm:text-3xl mb-12">
          Secure by Design, Informed by Practice
        </h2>
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {features.map((feat, idx) => {
            const Icon = feat.icon;
            return (
              <div key={idx} className="glass-card glass-card-hover rounded-xl p-6 relative flex flex-col justify-between">
                <div>
                  <div className="h-10 w-10 rounded-lg bg-cyber-blue/10 border border-cyber-blue/20 flex items-center justify-center mb-5">
                    <Icon className="h-5 w-5 text-cyber-blue" />
                  </div>
                  <h3 className="text-base font-bold text-white mb-2">{feat.title}</h3>
                  <p className="text-xs text-slate-400 leading-relaxed">{feat.desc}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Metrics Row */}
      <div className="mx-auto mt-24 max-w-5xl px-4 sm:px-6 lg:px-8 border-t border-cyber-border/40 pt-16">
        <div className="grid grid-cols-1 gap-y-10 text-center sm:grid-cols-3">
          <div className="flex flex-col items-center">
            <span className="text-5xl font-extrabold text-cyber-blue font-mono text-glow-blue">90%</span>
            <span className="mt-2 text-xs text-slate-400 uppercase tracking-widest">Breach Risk Reduction</span>
          </div>
          <div className="flex flex-col items-center">
            <span className="text-5xl font-extrabold text-cyber-neonGreen font-mono text-glow-green">12+</span>
            <span className="mt-2 text-xs text-slate-400 uppercase tracking-widest">Active Lesson Topics</span>
          </div>
          <div className="flex flex-col items-center">
            <span className="text-5xl font-extrabold text-purple-400 font-mono shadow-neon-purple">Instant</span>
            <span className="mt-2 text-xs text-slate-400 uppercase tracking-widest">AI Guard Analysis</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LandingPage;
