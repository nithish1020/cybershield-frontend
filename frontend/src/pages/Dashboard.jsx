import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import {
  Award,
  BookOpen,
  Activity,
  AlertTriangle,
  ChevronRight,
  TrendingUp,
  ShieldCheck,
  CheckCircle,
  HelpCircle
} from 'lucide-react';

const Dashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const res = await api.get('/api/auth/profile');
        if (res.data.success) {
          setData(res.data);
          // Sync securityScore in local storage profile
          const userObj = JSON.parse(localStorage.getItem('cybershield_user') || '{}');
          userObj.securityScore = res.data.user.securityScore;
          userObj.badges = res.data.user.badges;
          localStorage.setItem('cybershield_user', JSON.stringify(userObj));
        }
      } catch (err) {
        setError('Failed to fetch dashboard data.');
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  if (loading) {
    return (
      <div className="flex h-96 items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-cyber-blue border-t-transparent" />
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="glass-card rounded-xl p-6 border-red-500/20 bg-red-500/5 text-red-400">
        <p>{error || 'Unable to retrieve dashboard details.'}</p>
      </div>
    );
  }

  const { user, stats } = data;
  
  // Badge setup
  const allPossibleBadges = [
    { id: 'Cyber Beginner', title: 'Cyber Beginner', desc: 'Finished a beginner course', icon: ShieldCheck },
    { id: 'Phishing Defender', title: 'Phishing Defender', desc: 'Reported simulated phishing attempts', icon: CheckCircle },
    { id: 'Threat Hunter', title: 'Threat Hunter', desc: 'Logged multiple validated threat reports', icon: AlertTriangle },
    { id: 'Security Expert', title: 'Security Expert', desc: 'Completed intermediate/advanced modules', icon: Award }
  ];

  // Circle Math for score ring
  const radius = 55;
  const stroke = 8;
  const normalizedRadius = radius - stroke * 2;
  const circumference = normalizedRadius * 2 * Math.PI;
  const strokeDashoffset = circumference - (user.securityScore / 100) * circumference;

  const getRiskColor = (level) => {
    switch (level) {
      case 'High':
        return 'text-red-400 border border-red-500/30 bg-red-500/5 shadow-[0_0_15px_rgba(239,68,68,0.1)]';
      case 'Medium':
        return 'text-yellow-400 border border-yellow-500/30 bg-yellow-500/5 shadow-[0_0_15px_rgba(234,179,8,0.1)]';
      default:
        return 'text-cyber-neonGreen border border-cyber-neonGreen/30 bg-cyber-neonGreen/5 shadow-[0_0_15px_rgba(57,255,20,0.1)]';
    }
  };

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Top Banner Row */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white sm:text-3xl">Command Center</h1>
          <p className="text-sm text-slate-400">Monitor your security posture and threat awareness progress.</p>
        </div>
        <div className="flex items-center space-x-3">
          <span className="text-xs text-slate-400 uppercase font-mono">Cyber Risk Assessment:</span>
          <span className={`px-3 py-1 rounded-full text-xs font-bold font-mono uppercase ${getRiskColor(stats.riskLevel)}`}>
            {stats.riskLevel} Risk
          </span>
        </div>
      </div>

      {/* Grid: Score Circle & Top level stats cards */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Glowing Dial Card */}
        <div className="glass-card rounded-2xl p-6 flex items-center justify-between col-span-1 border border-cyber-blue/25 relative overflow-hidden">
          <div className="absolute top-0 right-0 h-16 w-16 bg-cyber-blue/5 blur-xl rounded-full" />
          <div className="space-y-2">
            <p className="text-xs font-bold font-mono tracking-widest text-slate-400 uppercase">Defense Standing</p>
            <h2 className="text-2xl font-black text-white">Security Score</h2>
            <p className="text-xs text-slate-400 leading-relaxed max-w-[150px]">
              Earn points by scoring high on quizzes and reporting simulated threats.
            </p>
          </div>
          <div className="relative flex items-center justify-center">
            {/* SVG Progress Ring */}
            <svg height={radius * 2} width={radius * 2} className="transform -rotate-90">
              <circle
                stroke="rgba(0, 242, 254, 0.08)"
                fill="transparent"
                strokeWidth={stroke}
                r={normalizedRadius}
                cx={radius}
                cy={radius}
              />
              <circle
                stroke={user.securityScore >= 80 ? '#39ff14' : user.securityScore >= 50 ? '#eab308' : '#ef4444'}
                fill="transparent"
                strokeWidth={stroke}
                strokeDasharray={circumference + ' ' + circumference}
                style={{ strokeDashoffset }}
                strokeLinecap="round"
                r={normalizedRadius}
                cx={radius}
                cy={radius}
                className="transition-all duration-1000 ease-out drop-shadow-[0_0_6px_rgba(57,255,20,0.4)]"
              />
            </svg>
            <div className="absolute flex flex-col items-center justify-center">
              <span className="text-2xl font-black font-mono text-white">{user.securityScore}</span>
              <span className="text-[9px] uppercase font-mono tracking-wider text-slate-500">/ 100</span>
            </div>
          </div>
        </div>

        {/* Counter cards */}
        <div className="grid grid-cols-2 gap-4 col-span-1 lg:col-span-2">
          
          <div className="glass-card rounded-xl p-5 flex flex-col justify-between glass-card-hover">
            <div className="flex items-center justify-between">
              <span className="text-xs text-slate-400 font-semibold">Courses Finished</span>
              <BookOpen className="h-5 w-5 text-cyber-blue" />
            </div>
            <div className="mt-4">
              <h3 className="text-3xl font-extrabold text-white font-mono">{stats.completedCourses}</h3>
              <p className="text-xs text-slate-400 mt-1 font-mono">Lessons done: {stats.completedLessons}</p>
            </div>
          </div>

          <div className="glass-card rounded-xl p-5 flex flex-col justify-between glass-card-hover">
            <div className="flex items-center justify-between">
              <span className="text-xs text-slate-400 font-semibold">Quiz Performance</span>
              <Activity className="h-5 w-5 text-cyber-blue" />
            </div>
            <div className="mt-4">
              <h3 className="text-3xl font-extrabold text-white font-mono">{stats.averageQuizScore}%</h3>
              <p className="text-xs text-slate-400 mt-1 font-mono">Quizzes taken: {stats.quizzesTaken}</p>
            </div>
          </div>

          <div className="glass-card rounded-xl p-5 flex flex-col justify-between glass-card-hover">
            <div className="flex items-center justify-between">
              <span className="text-xs text-slate-400 font-semibold">Threats Logged</span>
              <AlertTriangle className="h-5 w-5 text-purple-400" />
            </div>
            <div className="mt-4">
              <h3 className="text-3xl font-extrabold text-white font-mono">{stats.reportsFiled}</h3>
              <p className="text-xs text-slate-400 mt-1 font-mono">Incident reports pending review</p>
            </div>
          </div>

          <div className="glass-card rounded-xl p-5 flex flex-col justify-between glass-card-hover">
            <div className="flex items-center justify-between">
              <span className="text-xs text-slate-400 font-semibold">Badges Rack</span>
              <Award className="h-5 w-5 text-cyber-blue animate-bounce" />
            </div>
            <div className="mt-4">
              <h3 className="text-3xl font-extrabold text-white font-mono">{user.badges?.length || 0}</h3>
              <p className="text-xs text-slate-400 mt-1 font-mono">Unlocked micro-badges</p>
            </div>
          </div>

        </div>
      </div>

      {/* Grid: Charts & Badges shelf */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Custom SVG Line Chart for score history */}
        <div className="glass-card rounded-2xl p-6 lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <TrendingUp className="h-4 w-4 text-cyber-blue" />
              <h3 className="text-base font-bold text-white">Defense Rating History</h3>
            </div>
            <span className="text-xs text-slate-400 font-mono">Performance Log</span>
          </div>

          {/* SVG Line Graph */}
          <div className="w-full h-48 bg-[#030712]/30 rounded-lg p-2 border border-cyber-border/40 relative">
            <svg viewBox="0 0 500 200" className="w-full h-full">
              {/* Grid Lines */}
              <line x1="40" y1="20" x2="480" y2="20" stroke="rgba(255,255,255,0.03)" strokeWidth="1" />
              <line x1="40" y1="70" x2="480" y2="70" stroke="rgba(255,255,255,0.03)" strokeWidth="1" />
              <line x1="40" y1="120" x2="480" y2="120" stroke="rgba(255,255,255,0.03)" strokeWidth="1" />
              <line x1="40" y1="170" x2="480" y2="170" stroke="rgba(255,255,255,0.08)" strokeWidth="1" />

              {/* Y Axis Labels */}
              <text x="15" y="25" fill="#64748b" fontSize="10" fontFamily="monospace">100</text>
              <text x="20" y="125" fill="#64748b" fontSize="10" fontFamily="monospace">50</text>
              <text x="25" y="175" fill="#64748b" fontSize="10" fontFamily="monospace">0</text>

              {/* Data points mapping (x0: 50, x1: 170, x2: 290, x3: 410) */}
              {/* y-coords: 20 is 100, 170 is 0. formula: 170 - (val / 100)*150 */}
              <g>
                {/* SVG path connecting points */}
                <path
                  d={`M 50 ${170 - (100 / 100) * 150} L 180 ${170 - (90 / 100) * 150} L 310 ${170 - (stats.averageQuizScore > 0 ? stats.averageQuizScore : 95) / 100 * 150} L 440 ${170 - (user.securityScore / 100) * 150}`}
                  fill="none"
                  stroke="#00f2fe"
                  strokeWidth="3"
                  strokeLinecap="round"
                  className="drop-shadow-[0_0_6px_rgba(0,242,254,0.4)]"
                />

                {/* Shading area below path */}
                <path
                  d={`M 50 170 L 50 ${170 - (100 / 100) * 150} L 180 ${170 - (90 / 100) * 150} L 310 ${170 - (stats.averageQuizScore > 0 ? stats.averageQuizScore : 95) / 100 * 150} L 440 ${170 - (user.securityScore / 100) * 150} L 440 170 Z`}
                  fill="url(#chart-grad)"
                />

                {/* Interactive Points */}
                <circle cx="50" cy={170 - (100 / 100) * 150} r="4" fill="#00f2fe" stroke="#030712" strokeWidth="2" />
                <circle cx="180" cy={170 - (90 / 100) * 150} r="4" fill="#00f2fe" stroke="#030712" strokeWidth="2" />
                <circle cx="310" cy={170 - (stats.averageQuizScore > 0 ? stats.averageQuizScore : 95) / 100 * 150} r="4" fill="#00f2fe" stroke="#030712" strokeWidth="2" />
                <circle cx="440" cy={170 - (user.securityScore / 100) * 150} r="4" fill="#00f2fe" stroke="#030712" strokeWidth="2" />

                {/* X Axis Labels */}
                <text x="50" y="190" fill="#64748b" fontSize="9" textAnchor="middle">Initial</text>
                <text x="180" y="190" fill="#64748b" fontSize="9" textAnchor="middle">Lessons</text>
                <text x="310" y="190" fill="#64748b" fontSize="9" textAnchor="middle">Assessments</text>
                <text x="440" y="190" fill="#64748b" fontSize="9" textAnchor="middle">Current</text>
              </g>

              {/* Define Chart Gradient */}
              <defs>
                <linearGradient id="chart-grad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#00f2fe" stopOpacity="0.25" />
                  <stop offset="100%" stopColor="#00f2fe" stopOpacity="0.0" />
                </linearGradient>
              </defs>
            </svg>
          </div>
        </div>

        {/* Badges Shelf */}
        <div className="glass-card rounded-2xl p-6 col-span-1 space-y-4">
          <div className="flex items-center space-x-2">
            <Award className="h-4 w-4 text-cyber-blue" />
            <h3 className="text-base font-bold text-white">Achievements Shelf</h3>
          </div>
          <div className="space-y-3 pt-2">
            {allPossibleBadges.map((badge) => {
              const hasBadge = user.badges?.includes(badge.id);
              const IconComponent = badge.icon;
              return (
                <div
                  key={badge.id}
                  className={`flex items-center space-x-3 rounded-xl p-3 border transition-all duration-300 ${
                    hasBadge
                      ? 'bg-cyber-navy/85 border-cyber-blue/20 text-white'
                      : 'bg-slate-900/10 border-transparent text-slate-500 opacity-40'
                  }`}
                >
                  <div className={`p-2 rounded-lg ${hasBadge ? 'bg-cyber-blue/10 text-cyber-blue' : 'bg-slate-900 text-slate-600'}`}>
                    <IconComponent className="h-5 w-5" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold font-mono">{badge.title}</h4>
                    <p className="text-[10px] mt-0.5 text-slate-400">{badge.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

      </div>

      {/* Interactive Quick-actions Panel */}
      <div className="glass-card rounded-2xl p-6 space-y-4">
        <h3 className="text-base font-bold text-white">Recommended Actions</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Link
            to="/courses"
            className="flex items-center justify-between rounded-xl border border-cyber-border bg-[#030712]/30 p-4 transition-all duration-300 hover:border-cyber-blue/40 hover:bg-[#030712]/60 hover:shadow-neon-blue group"
          >
            <div>
              <h4 className="text-xs font-bold text-white">Resume Training</h4>
              <p className="text-[10px] text-slate-400 mt-1">Access text lessons and raise awareness</p>
            </div>
            <ChevronRight className="h-4 w-4 text-slate-500 group-hover:text-cyber-blue transition-colors" />
          </Link>

          <Link
            to="/chatbot"
            className="flex items-center justify-between rounded-xl border border-cyber-border bg-[#030712]/30 p-4 transition-all duration-300 hover:border-cyber-blue/40 hover:bg-[#030712]/60 hover:shadow-neon-blue group"
          >
            <div>
              <h4 className="text-xs font-bold text-white">Ask CyberGuard AI</h4>
              <p className="text-[10px] text-slate-400 mt-1">Analyze phishing or ask threat questions</p>
            </div>
            <ChevronRight className="h-4 w-4 text-slate-500 group-hover:text-cyber-blue transition-colors" />
          </Link>

          <Link
            to="/phishing-simulator"
            className="flex items-center justify-between rounded-xl border border-cyber-border bg-[#030712]/30 p-4 transition-all duration-300 hover:border-cyber-blue/40 hover:bg-[#030712]/60 hover:shadow-neon-blue group"
          >
            <div>
              <h4 className="text-xs font-bold text-white">Test Phishing Skills</h4>
              <p className="text-[10px] text-slate-400 mt-1">Review active simulation alerts inbox</p>
            </div>
            <ChevronRight className="h-4 w-4 text-slate-500 group-hover:text-cyber-blue transition-colors" />
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
