import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import { Shield, User, Mail, Lock, ShieldAlert, AlertCircle, ArrowRight } from 'lucide-react';

const Register = () => {
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('STUDENT');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await axios.post('/api/auth/register', {
        name,
        email,
        password,
        role
      });

      if (response.data.success) {
        navigate('/login?registered=true');
      }
    } catch (err) {
      setError(
        err.response?.data?.error || 'Registration failed. Check password length or email.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-[calc(100vh-10rem)] items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="w-full max-w-md space-y-8 glass-card rounded-2xl p-8 relative">
        <div className="absolute top-0 right-0 h-24 w-24 bg-cyber-blue/5 blur-xl rounded-full" />
        
        <div className="text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-cyber-blue/10 border border-cyber-blue/20">
            <Shield className="h-6 w-6 text-cyber-blue" />
          </div>
          <h2 className="mt-6 text-3xl font-extrabold text-white">Enrollment Hub</h2>
          <p className="mt-2 text-xs text-slate-400 font-mono">CREATE SECURITY CLEARANCE</p>
        </div>

        {error && (
          <div className="flex items-center space-x-2 rounded-lg border border-red-500/30 bg-red-500/5 p-3.5 text-xs text-red-400">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form className="mt-8 space-y-5" onSubmit={handleSubmit}>
          <div className="space-y-4 rounded-md">
            <div>
              <label className="text-xs font-semibold text-slate-400 block mb-1">Full Name</label>
              <div className="relative">
                <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                  <User className="h-4 w-4 text-slate-500" />
                </div>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="block w-full rounded-lg border border-cyber-border bg-[#030712]/50 py-2.5 pl-10 pr-3 text-sm text-white placeholder-slate-500 focus:border-cyber-blue focus:outline-none focus:ring-1 focus:ring-cyber-blue"
                  placeholder="John Doe"
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-400 block mb-1">Email Address</label>
              <div className="relative">
                <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                  <Mail className="h-4 w-4 text-slate-500" />
                </div>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="block w-full rounded-lg border border-cyber-border bg-[#030712]/50 py-2.5 pl-10 pr-3 text-sm text-white placeholder-slate-500 focus:border-cyber-blue focus:outline-none focus:ring-1 focus:ring-cyber-blue"
                  placeholder="name@company.com"
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-400 block mb-1">Password (6+ chars)</label>
              <div className="relative">
                <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                  <Lock className="h-4 w-4 text-slate-500" />
                </div>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="block w-full rounded-lg border border-cyber-border bg-[#030712]/50 py-2.5 pl-10 pr-3 text-sm text-white placeholder-slate-500 focus:border-cyber-blue focus:outline-none focus:ring-1 focus:ring-cyber-blue"
                  placeholder="••••••••"
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-400 block mb-1">Platform Role</label>
              <div className="relative">
                <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                  <ShieldAlert className="h-4 w-4 text-slate-500" />
                </div>
                <select
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  className="block w-full rounded-lg border border-cyber-border bg-[#030712] py-2.5 pl-10 pr-3 text-sm text-white focus:border-cyber-blue focus:outline-none focus:ring-1 focus:ring-cyber-blue"
                >
                  <option value="STUDENT">STUDENT (Access course modules, earn badges)</option>
                  <option value="TRAINER">TRAINER (Create lessons/quizzes, review users)</option>
                  <option value="ADMIN">ADMIN (Full management & campaign builder)</option>
                </select>
              </div>
            </div>
          </div>

          <div>
            <button
              type="submit"
              disabled={loading}
              className="group relative flex w-full justify-center items-center space-x-2 rounded-lg bg-cyber-blue py-2.5 text-sm font-semibold text-black shadow-neon-blue transition-all hover:scale-102 hover:shadow-[0_0_20px_rgba(0,242,254,0.6)] disabled:opacity-50"
            >
              <span>{loading ? 'Processing clearance...' : 'Register Session'}</span>
              {!loading && <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />}
            </button>
          </div>
        </form>

        <div className="text-center text-xs text-slate-500 pt-2">
          Already registered?{' '}
          <Link to="/login" className="text-cyber-blue hover:underline">
            Login here
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Register;
