import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Shield, LogOut, User, Activity } from 'lucide-react';

const Navbar = () => {
  const navigate = useNavigate();
  const storedUser = localStorage.getItem('cybershield_user');
  let user = null;
  if (storedUser) {
    try {
      user = JSON.parse(storedUser);
    } catch (e) {
      user = null;
    }
  }

  const handleLogout = () => {
    localStorage.removeItem('cybershield_token');
    localStorage.removeItem('cybershield_user');
    navigate('/login');
  };

  const getRoleBadgeColor = (role) => {
    switch (role) {
      case 'ADMIN':
        return 'bg-red-500/10 text-red-400 border border-red-500/30';
      case 'TRAINER':
        return 'bg-purple-500/10 text-purple-400 border border-purple-500/30';
      default:
        return 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30';
    }
  };

  const getScoreColor = (score) => {
    if (score >= 80) return 'text-cyber-neonGreen';
    if (score >= 50) return 'text-yellow-400';
    return 'text-red-400';
  };

  return (
    <nav className="sticky top-0 z-50 w-full border-b border-cyber-border bg-[#030712]/85 backdrop-blur-md">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          <div className="flex items-center">
            <Link to="/" className="flex items-center space-x-2">
              <Shield className="h-8 w-8 text-cyber-blue drop-shadow-[0_0_8px_rgba(0,242,254,0.5)] animate-pulse" />
              <span className="font-semibold tracking-wider text-xl font-mono text-white">
                CYBER<span className="text-cyber-blue text-glow-blue">SHIELD</span>
                <span className="text-xs bg-cyber-blue/10 text-cyber-blue border border-cyber-blue/30 px-1.5 py-0.5 rounded ml-2">AI</span>
              </span>
            </Link>
          </div>

          {user ? (
            <div className="flex items-center space-x-4 sm:space-x-6">
              {/* Security Score Badge */}
              <div className="flex items-center space-x-2 rounded-lg bg-cyber-navy/80 px-3 py-1.5 border border-cyber-border">
                <Activity className="h-4 w-4 text-cyber-blue" />
                <span className="hidden sm:inline text-xs text-slate-400 font-mono">Security Score:</span>
                <span className={`font-bold font-mono ${getScoreColor(user.securityScore)}`}>
                  {user.securityScore !== undefined ? user.securityScore : 100}
                </span>
              </div>

              {/* Profile dropdown / identity */}
              <div className="flex items-center space-x-2">
                <div className="h-8 w-8 rounded-full border border-cyber-blue/20 bg-cyber-navy flex items-center justify-center">
                  <User className="h-4 w-4 text-cyber-blue" />
                </div>
                <div className="hidden md:block text-left">
                  <p className="text-xs font-medium text-white">{user.name}</p>
                  <span className={`inline-block text-[10px] font-mono px-1 rounded mt-0.5 ${getRoleBadgeColor(user.role)}`}>
                    {user.role}
                  </span>
                </div>
              </div>

              {/* Logout */}
              <button
                onClick={handleLogout}
                className="flex items-center space-x-1.5 rounded-lg border border-red-500/20 bg-red-500/5 px-3 py-1.5 text-xs text-red-400 transition-all hover:bg-red-500/20 hover:text-white"
                title="Logout"
              >
                <LogOut className="h-4 w-4" />
                <span className="hidden sm:inline">Logout</span>
              </button>
            </div>
          ) : (
            <div className="flex items-center space-x-4">
              <Link
                to="/login"
                className="text-xs text-slate-400 hover:text-cyber-blue transition-colors"
              >
                Sign In
              </Link>
              <Link
                to="/register"
                className="rounded-lg bg-cyber-blue px-4 py-1.5 text-xs font-semibold text-black shadow-neon-blue transition-all hover:scale-105"
              >
                Join Platform
              </Link>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
