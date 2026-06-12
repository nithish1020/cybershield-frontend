import React, { useState, useEffect } from 'react';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import axios from 'axios';
import { Shield, Mail, Lock, AlertCircle, ArrowRight } from 'lucide-react';

const Login = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');

  // Check if session expired or redirect query params are active
  useEffect(() => {
    const searchParams = new URLSearchParams(location.search);
    if (searchParams.get('expired')) {
      setError('Your security token has expired. Please log in again.');
    }
    if (searchParams.get('registered')) {
      setSuccessMsg('Registration successful! Please log in to continue.');
    }
  }, [location]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');
    setLoading(true);

    try {
      const response = await axios.post('/api/auth/login', { email, password });
      
      if (response.data.success) {
        localStorage.setItem('cybershield_token', response.data.token);
        localStorage.setItem('cybershield_user', JSON.stringify({
          _id: response.data._id,
          name: response.data.name,
          email: response.data.email,
          role: response.data.role,
          securityScore: response.data.securityScore,
          badges: response.data.badges
        }));
        
        // Redirect to requested page or default dashboard
        const from = location.state?.from?.pathname || '/dashboard';
        navigate(from, { replace: true });
        window.location.reload(); // Hard reload to trigger sidebar/navbar hooks
      }
    } catch (err) {
      setError(
        err.response?.data?.error || 'Login failed. Please check your network and credentials.'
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
          <h2 className="mt-6 text-3xl font-extrabold text-white">Access Center</h2>
          <p className="mt-2 text-xs text-slate-400 font-mono">AUTHENTICATE SECURE SESSION</p>
        </div>

        {error && (
          <div className="flex items-center space-x-2 rounded-lg border border-red-500/30 bg-red-500/5 p-3.5 text-xs text-red-400">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {successMsg && (
          <div className="flex items-center space-x-2 rounded-lg border border-cyber-neonGreen/30 bg-cyber-neonGreen/5 p-3.5 text-xs text-cyber-neonGreen">
            <Shield className="h-4 w-4 shrink-0" />
            <span>{successMsg}</span>
          </div>
        )}

        <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
          <div className="space-y-4 rounded-md">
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
              <label className="text-xs font-semibold text-slate-400 block mb-1">Password</label>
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
          </div>

          <div>
            <button
              type="submit"
              disabled={loading}
              className="group relative flex w-full justify-center items-center space-x-2 rounded-lg bg-cyber-blue py-2.5 text-sm font-semibold text-black shadow-neon-blue transition-all hover:scale-102 hover:shadow-[0_0_20px_rgba(0,242,254,0.6)] disabled:opacity-50"
            >
              <span>{loading ? 'Authenticating...' : 'Sign In'}</span>
              {!loading && <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />}
            </button>
          </div>
        </form>

        <div className="text-center text-xs text-slate-500 pt-2">
          New to the workspace?{' '}
          <Link to="/register" className="text-cyber-blue hover:underline">
            Register Account
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Login;
