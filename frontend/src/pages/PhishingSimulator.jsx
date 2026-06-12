import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { Mail, ShieldCheck, ShieldAlert, AlertTriangle, Play, Users, BarChart, Info, Check, Plus } from 'lucide-react';

const PhishingSimulator = () => {
  const [campaigns, setCampaigns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Student view states
  const [selectedMail, setSelectedMail] = useState(null);
  const [reportedMails, setReportedMails] = useState([]);
  const [clickedMails, setClickedMails] = useState([]);
  const [studentMsg, setStudentMsg] = useState('');

  // Admin/Trainer form states
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newSubject, setNewSubject] = useState('');
  const [newBody, setNewBody] = useState('');
  const [newFakeUrl, setNewFakeUrl] = useState('');
  const [formLoading, setFormLoading] = useState(false);

  const storedUser = localStorage.getItem('cybershield_user');
  let user = null;
  if (storedUser) {
    try {
      user = JSON.parse(storedUser);
    } catch (e) {
      user = null;
    }
  }

  const isStaff = user && (user.role === 'ADMIN' || user.role === 'TRAINER');

  const fetchCampaigns = async () => {
    try {
      setLoading(true);
      const res = await api.get('/api/phishing/campaigns');
      if (res.data.success) {
        setCampaigns(res.data.data);
        if (res.data.data.length > 0 && !isStaff) {
          // Student: select first email by default
          setSelectedMail(res.data.data[0]);
        }
      }
    } catch (err) {
      setError('Failed to fetch phishing campaigns.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCampaigns();
  }, []);

  const handleReport = async (campaignId) => {
    try {
      setStudentMsg('');
      const res = await api.post(`/api/phishing/interact/${campaignId}/report`);
      if (res.data.success) {
        setStudentMsg(res.data.message);
        setReportedMails([...reportedMails, campaignId]);
        
        // Sync score in local storage
        const userObj = JSON.parse(localStorage.getItem('cybershield_user') || '{}');
        userObj.securityScore = Math.min(100, (userObj.securityScore || 100) + 15);
        if (!userObj.badges.includes('Phishing Defender')) {
          // Check if we need to award badge (handled on backend, but let's refresh locally)
          userObj.badges.push('Phishing Defender');
        }
        localStorage.setItem('cybershield_user', JSON.stringify(userObj));
      }
    } catch (err) {
      setStudentMsg('Error reporting phishing simulation email.');
    }
  };

  const handleCreateCampaign = async (e) => {
    e.preventDefault();
    setError('');
    setFormLoading(true);

    try {
      const res = await api.post('/api/phishing/campaigns', {
        title: newTitle,
        subject: newSubject,
        body: newBody,
        fakeUrl: newFakeUrl
      });

      if (res.data.success) {
        setShowCreateForm(false);
        setNewTitle('');
        setNewSubject('');
        setNewBody('');
        setNewFakeUrl('');
        fetchCampaigns();
      }
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to launch new simulation campaign.');
    } finally {
      setFormLoading(false);
    }
  };

  if (loading && campaigns.length === 0) {
    return (
      <div className="flex h-96 items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-cyber-blue border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white sm:text-3xl">Phishing Simulator</h1>
          <p className="text-sm text-slate-400">
            {isStaff 
              ? 'Configure simulation drills and monitor organizational click-through rates.' 
              : 'Audit your threat detection capabilities in our simulated corporate inbox.'}
          </p>
        </div>
        {isStaff && (
          <button
            onClick={() => setShowCreateForm(!showCreateForm)}
            className="flex items-center space-x-1.5 rounded-lg bg-cyber-blue px-4 py-2 text-xs font-bold text-black shadow-neon-blue transition-all hover:scale-102"
          >
            <Plus className="h-4 w-4" />
            <span>Launch Campaign</span>
          </button>
        )}
      </div>

      {error && (
        <div className="glass-card rounded-xl p-4 border-red-500/20 bg-red-500/5 text-red-400 text-xs flex items-center space-x-2">
          <AlertTriangle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* ====================================================
          ADMIN / INSTRUCTOR CONSOLE VIEW
          ==================================================== */}
      {isStaff ? (
        <div className="space-y-6">
          {/* Create Form */}
          {showCreateForm && (
            <form onSubmit={handleCreateCampaign} className="glass-card rounded-2xl p-6 border-cyber-blue/20 space-y-4">
              <h3 className="text-sm font-bold text-white font-mono uppercase tracking-widest">New Simulation Campaign</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-[10px] font-bold text-slate-400 uppercase font-mono block mb-1">Campaign Identifier</label>
                  <input
                    type="text"
                    required
                    value={newTitle}
                    onChange={(e) => setNewTitle(e.target.value)}
                    placeholder="e.g. Q3 Office quota alert"
                    className="block w-full rounded-lg border border-cyber-border bg-[#030712]/50 px-3 py-2 text-xs text-white placeholder-slate-500 focus:border-cyber-blue focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold text-slate-400 uppercase font-mono block mb-1">Email Subject Header</label>
                  <input
                    type="text"
                    required
                    value={newSubject}
                    onChange={(e) => setNewSubject(e.target.value)}
                    placeholder="e.g. URGENT: Complete mailbox space quota update"
                    className="block w-full rounded-lg border border-cyber-border bg-[#030712]/50 px-3 py-2 text-xs text-white placeholder-slate-500 focus:border-cyber-blue focus:outline-none"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="text-[10px] font-bold text-slate-400 uppercase font-mono block mb-1">Interactive Attack Target Link (Fake URL)</label>
                  <input
                    type="text"
                    required
                    value={newFakeUrl}
                    onChange={(e) => setNewFakeUrl(e.target.value)}
                    placeholder="e.g. http://office-portal-update.com/login"
                    className="block w-full rounded-lg border border-cyber-border bg-[#030712]/50 px-3 py-2 text-xs text-white placeholder-slate-500 focus:border-cyber-blue focus:outline-none font-mono"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="text-[10px] font-bold text-slate-400 uppercase font-mono block mb-1">Email Body Payload (supports HTML/Text)</label>
                  <textarea
                    required
                    rows="5"
                    value={newBody}
                    onChange={(e) => setNewBody(e.target.value)}
                    placeholder="Provide email HTML or text. Embed the Action Link clearly so students click it."
                    className="block w-full rounded-lg border border-cyber-border bg-[#030712]/50 px-3 py-2 text-xs text-white placeholder-slate-500 focus:border-cyber-blue focus:outline-none font-mono"
                  />
                </div>
              </div>
              <div className="flex justify-end space-x-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowCreateForm(false)}
                  className="rounded-lg border border-cyber-border bg-transparent px-4 py-2 text-xs text-slate-400 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={formLoading}
                  className="rounded-lg bg-cyber-blue px-5 py-2 text-xs font-bold text-black shadow-neon-blue"
                >
                  {formLoading ? 'Launching...' : 'Run Drill Campaign'}
                </button>
              </div>
            </form>
          )}

          {/* Campaigns Telemetry List */}
          <div className="glass-card rounded-2xl overflow-hidden border border-cyber-border/40">
            <div className="p-5 border-b border-cyber-border/40">
              <h3 className="text-sm font-bold text-white font-mono uppercase tracking-widest flex items-center space-x-2">
                <BarChart className="h-4 w-4 text-cyber-blue" />
                <span>Active Simulation Campaigns</span>
              </h3>
            </div>
            
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-cyber-border/30 bg-[#030712]/40 text-slate-400 font-mono">
                    <th className="p-4">Identifier</th>
                    <th className="p-4">Subject</th>
                    <th className="p-4 text-center">Opened</th>
                    <th className="p-4 text-center">Clicked (Failed)</th>
                    <th className="p-4 text-center">Reported (Passed)</th>
                    <th className="p-4 text-center">Susceptibility Rate</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-cyber-border/10">
                  {campaigns.length > 0 ? (
                    campaigns.map((camp) => {
                      const opens = camp.opened?.length || 0;
                      const clicks = camp.clicked?.length || 0;
                      const reports = camp.reported?.length || 0;
                      // Clicked rate is susceptibility
                      const totalActions = clicks + reports;
                      const clickRate = totalActions > 0 ? Math.round((clicks / totalActions) * 100) : 0;

                      return (
                        <tr key={camp._id} className="hover:bg-slate-900/30">
                          <td className="p-4 font-bold text-white">{camp.title}</td>
                          <td className="p-4 text-slate-400">{camp.subject}</td>
                          <td className="p-4 text-center text-slate-200 font-mono">{opens}</td>
                          <td className="p-4 text-center text-red-400 font-mono font-bold">{clicks}</td>
                          <td className="p-4 text-center text-cyber-neonGreen font-mono font-bold">{reports}</td>
                          <td className="p-4 text-center">
                            <span className={`px-2 py-0.5 rounded font-mono font-bold ${
                              clickRate > 50 ? 'bg-red-500/10 text-red-400 border border-red-500/20' : 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                            }`}>
                              {clickRate}%
                            </span>
                          </td>
                        </tr>
                      );
                    })
                  ) : (
                    <tr>
                      <td colSpan="6" className="p-8 text-center text-slate-500">
                        No phishing campaigns active. Launch one using the button above.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      ) : (
        /* ====================================================
            STUDENT CLIENT SIMULATION INBOX VIEW
            ==================================================== */
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-[500px]">
          
          {/* Left Mailbox Index */}
          <div className="glass-card rounded-2xl overflow-hidden border border-cyber-border/40 flex flex-col col-span-1">
            <div className="p-4 border-b border-cyber-border/40 bg-[#030712]/30 flex items-center justify-between">
              <span className="text-xs font-bold font-mono text-white flex items-center space-x-1.5">
                <Mail className="h-4 w-4 text-cyber-blue" />
                <span>INBOX (SIMULATED)</span>
              </span>
              <span className="text-[9px] bg-cyber-blue/10 text-cyber-blue px-1.5 py-0.5 rounded font-mono">
                {campaigns.length} Messages
              </span>
            </div>

            <div className="flex-1 overflow-y-auto divide-y divide-cyber-border/10">
              {campaigns.map((mail) => {
                const isReported = reportedMails.includes(mail._id);
                const isSelected = selectedMail && selectedMail._id === mail._id;

                return (
                  <button
                    key={mail._id}
                    onClick={() => {
                      setSelectedMail(mail);
                      setStudentMsg('');
                    }}
                    className={`w-full text-left p-4 transition-colors text-xs flex flex-col space-y-1 ${
                      isSelected ? 'bg-cyber-blue/10 border-l-2 border-cyber-blue' : 'hover:bg-slate-900/40'
                    }`}
                  >
                    <div className="flex justify-between items-center w-full">
                      <span className="font-bold text-white truncate max-w-[130px]">Security Drill Admin</span>
                      {isReported && (
                        <span className="text-[9px] font-mono text-cyber-neonGreen flex items-center space-x-0.5 bg-cyber-neonGreen/5 border border-cyber-neonGreen/20 px-1 rounded">
                          <Check className="h-3 w-3" /> <span>Reported</span>
                        </span>
                      )}
                    </div>
                    <p className="font-semibold text-slate-300 truncate">{mail.subject}</p>
                    <p className="text-slate-500 line-clamp-1">{mail.body.replace(/<[^>]*>/g, '')}</p>
                  </button>
                );
              })}
              {campaigns.length === 0 && (
                <div className="p-8 text-center text-slate-500">Inbox is empty.</div>
              )}
            </div>
          </div>

          {/* Right Mail Viewer Body */}
          <div className="glass-card rounded-2xl overflow-hidden border border-cyber-border/40 flex flex-col justify-between col-span-1 lg:col-span-2">
            {selectedMail ? (
              <>
                {/* Header detail */}
                <div className="p-5 border-b border-cyber-border/40 bg-[#030712]/30 space-y-2">
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="text-sm font-bold text-white">{selectedMail.subject}</h3>
                      <p className="text-[10px] text-slate-500 font-mono mt-1">
                        From: <span className="text-slate-300 font-semibold">&lt;admin-mailbox@corporate-secure-update.com&gt;</span>
                      </p>
                    </div>
                  </div>
                </div>

                {/* Email Body */}
                <div className="flex-1 overflow-y-auto p-6 text-xs text-slate-300 space-y-4">
                  {/* Warning label if already reported */}
                  {reportedMails.includes(selectedMail._id) && (
                    <div className="rounded-lg border border-cyber-neonGreen/30 bg-cyber-neonGreen/5 p-3 text-[10px] text-cyber-neonGreen flex items-center space-x-1.5">
                      <ShieldCheck className="h-4 w-4 shrink-0" />
                      <span>Email flagged. Threat mitigated successfully. +15 Security standing awarded!</span>
                    </div>
                  )}

                  {/* Render content */}
                  <div className="prose prose-invert prose-xs max-w-none space-y-3 whitespace-pre-line border border-cyber-border/20 p-4 rounded-xl bg-slate-900/20">
                    {selectedMail.body}
                    
                    {/* Simulated Fake Action Link */}
                    <div className="pt-4">
                      {/* Instead of direct link, we route to click hook, appending userId so backend records click */}
                      <a
                        href={`/api/phishing/interact/${selectedMail._id}/${user._id}/click`}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-block bg-blue-600 hover:bg-blue-700 text-white font-mono text-[10px] font-bold px-4 py-2 rounded border border-blue-500/30"
                      >
                        {selectedMail.fakeUrl}
                      </a>
                    </div>
                  </div>

                  {studentMsg && (
                    <div className="rounded-lg border border-cyber-blue/30 bg-cyber-blue/5 p-3 text-[10px] text-cyber-blue">
                      {studentMsg}
                    </div>
                  )}
                </div>

                {/* Actions footer */}
                <div className="p-4 border-t border-cyber-border/40 bg-[#030712]/40 flex justify-end space-x-2">
                  <button
                    onClick={() => handleReport(selectedMail._id)}
                    disabled={reportedMails.includes(selectedMail._id)}
                    className="flex items-center space-x-1.5 rounded-lg border border-cyber-neonGreen/30 bg-cyber-neonGreen/5 px-4 py-2 text-xs font-bold text-cyber-neonGreen hover:bg-cyber-neonGreen/20 disabled:opacity-40 disabled:hover:bg-cyber-neonGreen/5"
                  >
                    <ShieldCheck className="h-4 w-4" />
                    <span>Report Phishing</span>
                  </button>
                </div>
              </>
            ) : (
              <div className="flex h-full items-center justify-center text-slate-500">
                <div className="text-center space-y-2">
                  <Mail className="h-8 w-8 text-slate-600 mx-auto" />
                  <p className="text-xs">No email selected</p>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default PhishingSimulator;
