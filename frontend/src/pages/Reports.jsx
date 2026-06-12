import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { AlertTriangle, Plus, Clock, CheckCircle, ShieldAlert, Image, FileText } from 'lucide-react';

const Reports = () => {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Form states
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Phishing');
  const [description, setDescription] = useState('');
  const [screenshot, setScreenshot] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');

  const fetchReports = async () => {
    try {
      const res = await api.get('/api/reports');
      if (res.data.success) {
        setReports(res.data.data);
      }
    } catch (err) {
      setError('Failed to fetch threat reports log.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReports();
  }, []);

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setScreenshot(reader.result); // Base64 representation
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    setSuccessMsg('');

    try {
      const res = await api.post('/api/reports', {
        title,
        category,
        description,
        screenshot
      });

      if (res.data.success) {
        setSuccessMsg(res.data.message);
        setTitle('');
        setDescription('');
        setScreenshot('');
        // Reset file input
        const fileInput = document.getElementById('screenshot-file');
        if (fileInput) fileInput.value = '';

        fetchReports();
        
        // Update local standing score
        const userObj = JSON.parse(localStorage.getItem('cybershield_user') || '{}');
        userObj.securityScore = Math.min(100, (userObj.securityScore || 100) + 5);
        localStorage.setItem('cybershield_user', JSON.stringify(userObj));
        window.dispatchEvent(new Event('storage')); // Notify Navbar
      }
    } catch (err) {
      setError('Failed to submit incident report.');
    } finally {
      setSubmitting(false);
    }
  };

  const getStatusStyle = (status) => {
    switch (status) {
      case 'Resolved':
        return 'text-cyber-neonGreen bg-cyber-neonGreen/10 border border-cyber-neonGreen/20';
      case 'Under Review':
        return 'text-cyber-blue bg-cyber-blue/10 border border-cyber-blue/20';
      default:
        return 'text-yellow-400 bg-yellow-500/10 border border-yellow-500/20';
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-fade-in">
      
      {/* File Report Form */}
      <div className="glass-card rounded-2xl p-6 border-cyber-blue/20 h-fit space-y-4 col-span-1">
        <h2 className="text-sm font-bold text-white font-mono uppercase tracking-widest flex items-center space-x-1.5">
          <AlertTriangle className="h-4 w-4 text-cyber-blue" />
          <span>LOG SUSPICIOUS ACTIVITY</span>
        </h2>
        <p className="text-xs text-slate-400">
          Encountered a suspicious link or phishing template? File it immediately. Admins verify submissions and award score rewards.
        </p>

        {successMsg && (
          <div className="rounded-lg border border-cyber-neonGreen/30 bg-cyber-neonGreen/5 p-3.5 text-xs text-cyber-neonGreen">
            {successMsg}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4 pt-2">
          <div>
            <label className="text-[10px] font-bold text-slate-400 uppercase font-mono block mb-1">Threat Title</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Unofficial Password Request Page"
              className="block w-full rounded-lg border border-cyber-border bg-[#030712]/50 px-3 py-2 text-xs text-white placeholder-slate-500 focus:border-cyber-blue focus:outline-none"
            />
          </div>

          <div>
            <label className="text-[10px] font-bold text-slate-400 uppercase font-mono block mb-1">Threat Category</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="block w-full rounded-lg border border-cyber-border bg-[#030712] px-3 py-2 text-xs text-white focus:border-cyber-blue focus:outline-none"
            >
              <option value="Phishing">Phishing Email / Text</option>
              <option value="Malware">Malware / Suspicious Executable</option>
              <option value="Suspicious Link">Suspicious URL Link</option>
              <option value="Other">Other Security Hazard</option>
            </select>
          </div>

          <div>
            <label className="text-[10px] font-bold text-slate-400 uppercase font-mono block mb-1">Detailed Description</label>
            <textarea
              required
              rows="4"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Explain why this looks suspicious (sender details, links context, urgent requests)."
              className="block w-full rounded-lg border border-cyber-border bg-[#030712]/50 px-3 py-2 text-xs text-white placeholder-slate-500 focus:border-cyber-blue focus:outline-none"
            />
          </div>

          <div>
            <label className="text-[10px] font-bold text-slate-400 uppercase font-mono block mb-1">Attach Screen Capture</label>
            <div className="mt-1 flex items-center justify-center rounded-lg border border-dashed border-cyber-border px-6 py-4 bg-[#030712]/30 hover:border-cyber-blue/30 transition-colors">
              <div className="space-y-1 text-center">
                <Image className="mx-auto h-6 w-6 text-slate-500" />
                <div className="flex text-xs text-slate-400">
                  <label htmlFor="screenshot-file" className="relative cursor-pointer rounded-md font-bold text-cyber-blue hover:underline">
                    <span>Upload a file</span>
                    <input
                      id="screenshot-file"
                      type="file"
                      accept="image/*"
                      onChange={handleFileChange}
                      className="sr-only"
                    />
                  </label>
                  <p className="pl-1">or drag and drop</p>
                </div>
                <p className="text-[9px] text-slate-500">PNG, JPG up to 2MB</p>
              </div>
            </div>
            {screenshot && (
              <div className="mt-2 relative rounded border border-cyber-border/40 overflow-hidden h-20 w-full bg-slate-900 flex items-center justify-center">
                <img src={screenshot} alt="Preview" className="h-full object-contain" />
              </div>
            )}
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-lg bg-cyber-blue py-2.5 text-xs font-bold text-black shadow-neon-blue transition-transform hover:scale-102 disabled:opacity-50"
          >
            {submitting ? 'Submitting Threat...' : 'Submit Report (+5 Score)'}
          </button>
        </form>
      </div>

      {/* Submitted Logs Ledger */}
      <div className="glass-card rounded-2xl overflow-hidden border border-cyber-border/40 col-span-1 lg:col-span-2 flex flex-col h-[520px]">
        <div className="p-5 border-b border-cyber-border/40 bg-[#030712]/30">
          <h3 className="text-sm font-bold text-white font-mono uppercase tracking-widest flex items-center space-x-2">
            <FileText className="h-4 w-4 text-cyber-blue" />
            <span>THREAT LOGS LEDGER</span>
          </h3>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {reports.length > 0 ? (
            reports.map((report) => (
              <div key={report._id} className="rounded-xl border border-cyber-border bg-[#030712]/40 p-4 space-y-3">
                <div className="flex justify-between items-start">
                  <div>
                    <h4 className="text-xs font-bold text-white leading-tight">{report.title}</h4>
                    <p className="text-[9px] text-slate-500 font-mono mt-1">
                      Logged on: {new Date(report.createdAt).toLocaleString()} | Category: {report.category}
                    </p>
                  </div>
                  <span className={`px-2 py-0.5 rounded text-[9px] font-bold font-mono uppercase ${getStatusStyle(report.status)}`}>
                    {report.status}
                  </span>
                </div>

                <p className="text-[11px] text-slate-400 leading-relaxed whitespace-pre-line">
                  {report.description}
                </p>

                {report.screenshot && (
                  <div className="border border-cyber-border/30 rounded-lg overflow-hidden max-h-40 w-fit bg-slate-900">
                    <img src={report.screenshot} alt="Artifact Screenshot" className="max-h-40 object-contain" />
                  </div>
                )}
              </div>
            ))
          ) : (
            <div className="h-full flex items-center justify-center text-slate-500 text-xs">
              No threat logs filed by this session.
            </div>
          )}
        </div>
      </div>

    </div>
  );
};

export default Reports;
