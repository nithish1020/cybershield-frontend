import React, { useState, useEffect } from 'react';
import api from '../services/api';
import {
  ShieldAlert,
  Users,
  FileText,
  Plus,
  Trash2,
  Edit2,
  CheckCircle,
  AlertTriangle,
  UserCheck,
  BookOpen
} from 'lucide-react';

const AdminPanel = () => {
  const [activeTab, setActiveTab] = useState('Analytics');
  
  // Analytics State
  const [analytics, setAnalytics] = useState({
    totalUsers: 0,
    completedCoursesCount: 0,
    avgScore: 85,
    riskyCount: 0,
    totalReports: 0
  });

  // Database Data States
  const [users, setUsers] = useState([]);
  const [reports, setReports] = useState([]);
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Course Form States
  const [courseTitle, setCourseTitle] = useState('');
  const [courseDesc, setCourseDesc] = useState('');
  const [courseLevel, setCourseLevel] = useState('Beginner');
  const [courseCat, setCourseCat] = useState('');
  
  // Lesson Form States
  const [targetCourseId, setTargetCourseId] = useState('');
  const [lessonTitle, setLessonTitle] = useState('');
  const [lessonDesc, setLessonDesc] = useState('');
  const [lessonContent, setLessonContent] = useState('');
  const [lessonOrder, setLessonOrder] = useState(1);

  // Load Admin Data
  const loadAdminData = async () => {
    try {
      setLoading(true);
      setError('');
      
      // Fetch users
      const usersRes = await api.get('/api/auth/users');
      // Fetch reports
      const reportsRes = await api.get('/api/reports');
      // Fetch courses
      const coursesRes = await api.get('/api/courses');

      if (usersRes.data.success && reportsRes.data.success && coursesRes.data.success) {
        const usersList = usersRes.data.data || [];
        const reportsList = reportsRes.data.data || [];
        const coursesList = coursesRes.data.data || [];

        setUsers(usersList);
        setReports(reportsList);
        setCourses(coursesList);
        if (coursesList.length > 0) setTargetCourseId(coursesList[0]._id);

        // Compile metrics
        const totalUsers = usersList.length;
        const totalReports = reportsList.length;
        const riskyCount = usersList.filter(u => u.securityScore < 50).length;
        
        let avgScore = 100;
        if (totalUsers > 0) {
          const sum = usersList.reduce((acc, curr) => acc + (curr.securityScore || 0), 0);
          avgScore = Math.round(sum / totalUsers);
        }

        setAnalytics({
          totalUsers,
          completedCoursesCount: reportsList.filter(r => r.status === 'Resolved').length, // proxy for activity
          avgScore,
          riskyCount,
          totalReports
        });
      }
    } catch (err) {
      setError('Failed to fetch administrator dashboard resources.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAdminData();
  }, []);

  // Update report status
  const handleUpdateReportStatus = async (reportId, newStatus) => {
    try {
      const res = await api.put(`/api/reports/${reportId}/status`, { status: newStatus });
      if (res.data.success) {
        loadAdminData(); // Refresh metrics
      }
    } catch (err) {
      setError('Failed to update report status.');
    }
  };

  // Change user role
  const handleChangeRole = async (userId, newRole) => {
    try {
      const res = await api.put(`/api/auth/users/${userId}`, { role: newRole });
      if (res.data.success) {
        loadAdminData();
      }
    } catch (err) {
      setError('Failed to change user security clearance.');
    }
  };

  // Delete user
  const handleDeleteUser = async (userId) => {
    if (!window.confirm('Are you sure you want to revoke and delete this user session?')) return;
    try {
      const res = await api.delete(`/api/auth/users/${userId}`);
      if (res.data.success) {
        loadAdminData();
      }
    } catch (err) {
      setError('Failed to delete user.');
    }
  };

  // Create course
  const handleAddCourse = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post('/api/courses', {
        title: courseTitle,
        description: courseDesc,
        level: courseLevel,
        category: courseCat
      });
      if (res.data.success) {
        setCourseTitle('');
        setCourseDesc('');
        setCourseCat('');
        loadAdminData();
        alert('Course created successfully!');
      }
    } catch (err) {
      setError('Failed to create new course.');
    }
  };

  // Create lesson
  const handleAddLesson = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post('/api/lessons', {
        courseId: targetCourseId,
        title: lessonTitle,
        description: lessonDesc,
        content: lessonContent,
        order: Number(lessonOrder),
        examples: ['Aggressive call requesting verification codes.'],
        tips: ['Always confirm sender identity before taking actions.']
      });
      if (res.data.success) {
        setLessonTitle('');
        setLessonDesc('');
        setLessonContent('');
        setLessonOrder(prev => prev + 1);
        loadAdminData();
        alert('Lesson added to curriculum!');
      }
    } catch (err) {
      setError('Failed to append lesson.');
    }
  };

  if (loading && users.length === 0) {
    return (
      <div className="flex h-96 items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-cyber-blue border-t-transparent" />
      </div>
    );
  }

  const tabs = ['Analytics', 'User Control', 'Threat Reports', 'Content Builder'];

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-white sm:text-3xl">Admin Console</h1>
        <p className="text-sm text-slate-400">Enterprise security command center for trainer oversight.</p>
      </div>

      {error && (
        <div className="glass-card rounded-xl p-4 border-red-500/20 bg-red-500/5 text-red-400 text-xs flex items-center space-x-2">
          <ShieldAlert className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Tabs */}
      <div className="flex space-x-2 border-b border-cyber-border/40 pb-2">
        {tabs.map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-4 py-2 text-sm font-bold font-mono transition-all rounded-t-lg border-b-2 ${
              activeTab === tab
                ? 'border-cyber-blue text-cyber-blue bg-cyber-blue/5'
                : 'border-transparent text-slate-400 hover:text-white'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* ====================================================
          TAB 1: ANALYTICS DASHBOARD
          ==================================================== */}
      {activeTab === 'Analytics' && (
        <div className="space-y-6">
          {/* Counters Row */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="glass-card rounded-xl p-5 relative overflow-hidden">
              <p className="text-[10px] font-bold font-mono text-slate-500 uppercase">Organizational Users</p>
              <h3 className="text-3xl font-extrabold text-white mt-2 font-mono">{analytics.totalUsers}</h3>
              <Users className="absolute right-4 bottom-4 h-8 w-8 text-slate-700 pointer-events-none" />
            </div>

            <div className="glass-card rounded-xl p-5 relative overflow-hidden">
              <p className="text-[10px] font-bold font-mono text-slate-500 uppercase">Average Security Score</p>
              <h3 className="text-3xl font-extrabold text-cyber-blue mt-2 font-mono">{analytics.avgScore}</h3>
              <UserCheck className="absolute right-4 bottom-4 h-8 w-8 text-slate-700 pointer-events-none" />
            </div>

            <div className="glass-card rounded-xl p-5 relative overflow-hidden">
              <p className="text-[10px] font-bold font-mono text-slate-500 uppercase">High Risk Users</p>
              <h3 className="text-3xl font-extrabold text-red-500 mt-2 font-mono">{analytics.riskyCount}</h3>
              <AlertTriangle className="absolute right-4 bottom-4 h-8 w-8 text-slate-700 pointer-events-none animate-pulse" />
            </div>

            <div className="glass-card rounded-xl p-5 relative overflow-hidden">
              <p className="text-[10px] font-bold font-mono text-slate-500 uppercase">Threat Reports Logged</p>
              <h3 className="text-3xl font-extrabold text-purple-400 mt-2 font-mono">{analytics.totalReports}</h3>
              <FileText className="absolute right-4 bottom-4 h-8 w-8 text-slate-700 pointer-events-none" />
            </div>
          </div>

          {/* Quick List of pending reports */}
          <div className="glass-card rounded-xl overflow-hidden border border-cyber-border/40">
            <div className="p-4 border-b border-cyber-border/40 bg-[#030712]/30 flex justify-between items-center">
              <h4 className="text-xs font-bold text-white font-mono uppercase tracking-widest">Reports Awaiting Review</h4>
            </div>
            <div className="divide-y divide-cyber-border/10 p-4 space-y-3">
              {reports.filter(r => r.status === 'Pending').length > 0 ? (
                reports.filter(r => r.status === 'Pending').map((r) => (
                  <div key={r._id} className="flex flex-col md:flex-row md:items-center justify-between p-3 rounded-lg border border-cyber-border bg-[#030712]/40 gap-4">
                    <div className="space-y-1">
                      <h5 className="text-xs font-bold text-white">{r.title}</h5>
                      <p className="text-[10px] text-slate-500 font-mono">
                        Reporter: {r.userId?.name} ({r.userId?.email}) | Category: {r.category}
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleUpdateReportStatus(r._id, 'Resolved')}
                        className="bg-cyber-neonGreen/10 border border-cyber-neonGreen/30 hover:bg-cyber-neonGreen text-cyber-neonGreen hover:text-black font-bold text-[10px] px-3 py-1.5 rounded transition-all flex items-center space-x-1"
                      >
                        <CheckCircle className="h-3.5 w-3.5" />
                        <span>Resolve & Reward (+10 XP)</span>
                      </button>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center text-xs text-slate-500 py-6">No pending security threat reports.</div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ====================================================
          TAB 2: USER CONTROL PANEL
          ==================================================== */}
      {activeTab === 'User Control' && (
        <div className="glass-card rounded-xl overflow-hidden border border-cyber-border/40">
          <div className="p-4 border-b border-cyber-border/40 bg-[#030712]/30">
            <h4 className="text-xs font-bold text-white font-mono uppercase tracking-widest">Active User Directory</h4>
          </div>
          
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-cyber-border/30 bg-[#030712]/40 text-slate-400 font-mono">
                  <th className="p-4">User Details</th>
                  <th className="p-4">Email</th>
                  <th className="p-4">Security Score</th>
                  <th className="p-4">Role Authorization</th>
                  <th className="p-4 text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-cyber-border/10">
                {users.map((u) => (
                  <tr key={u._id} className="hover:bg-slate-900/20">
                    <td className="p-4 font-bold text-white">{u.name}</td>
                    <td className="p-4 text-slate-400 font-mono">{u.email}</td>
                    <td className="p-4 font-mono font-bold">
                      <span className={u.securityScore >= 80 ? 'text-cyber-neonGreen' : u.securityScore >= 50 ? 'text-yellow-400' : 'text-red-400'}>
                        {u.securityScore} / 100
                      </span>
                    </td>
                    <td className="p-4">
                      <select
                        value={u.role}
                        onChange={(e) => handleChangeRole(u._id, e.target.value)}
                        className="bg-cyber-navy border border-cyber-border text-[10px] text-white px-2 py-1 rounded"
                      >
                        <option value="STUDENT">STUDENT</option>
                        <option value="TRAINER">TRAINER</option>
                        <option value="ADMIN">ADMIN</option>
                      </select>
                    </td>
                    <td className="p-4 text-center">
                      <button
                        onClick={() => handleDeleteUser(u._id)}
                        className="p-1 rounded text-red-400 hover:bg-red-500/10 transition-colors"
                        title="Delete User"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ====================================================
          TAB 3: THREAT REPORTS MANAGER
          ==================================================== */}
      {activeTab === 'Threat Reports' && (
        <div className="glass-card rounded-xl overflow-hidden border border-cyber-border/40">
          <div className="p-4 border-b border-cyber-border/40 bg-[#030712]/30">
            <h4 className="text-xs font-bold text-white font-mono uppercase tracking-widest">Platform Threat Log Ingestion</h4>
          </div>

          <div className="divide-y divide-cyber-border/10">
            {reports.map((report) => (
              <div key={report._id} className="p-5 flex flex-col md:flex-row md:items-start justify-between gap-4">
                <div className="space-y-2 max-w-2xl">
                  <div className="flex items-center space-x-2">
                    <h4 className="text-xs font-bold text-white leading-tight">{report.title}</h4>
                    <span className={`px-2 py-0.5 rounded text-[8px] font-bold font-mono uppercase border ${
                      report.status === 'Resolved' ? 'text-cyber-neonGreen border-cyber-neonGreen/20 bg-cyber-neonGreen/5' : 'text-yellow-400 border-yellow-500/20 bg-yellow-500/5'
                    }`}>
                      {report.status}
                    </span>
                  </div>
                  <p className="text-[10px] text-slate-500 font-mono">
                    Filed by: {report.userId?.name} ({report.userId?.email}) | Category: {report.category} | Logged: {new Date(report.createdAt).toLocaleString()}
                  </p>
                  <p className="text-xs text-slate-400 leading-relaxed whitespace-pre-line">{report.description}</p>
                  {report.screenshot && (
                    <div className="border border-cyber-border/20 rounded overflow-hidden max-h-36 w-fit bg-slate-900">
                      <img src={report.screenshot} alt="Visual logs attachment" className="max-h-36 object-contain" />
                    </div>
                  )}
                </div>

                <div className="flex flex-col gap-2 shrink-0 md:text-right">
                  <span className="text-[9px] font-mono text-slate-500 uppercase">Change Status</span>
                  <div className="flex gap-1.5">
                    <button
                      onClick={() => handleUpdateReportStatus(report._id, 'Under Review')}
                      className={`text-[9px] font-bold font-mono px-2 py-1 rounded border ${
                        report.status === 'Under Review' ? 'bg-cyber-blue text-black border-transparent' : 'bg-transparent text-slate-400 border-cyber-border'
                      }`}
                    >
                      Audit
                    </button>
                    <button
                      onClick={() => handleUpdateReportStatus(report._id, 'Resolved')}
                      className={`text-[9px] font-bold font-mono px-2 py-1 rounded border ${
                        report.status === 'Resolved' ? 'bg-cyber-neonGreen text-black border-transparent' : 'bg-transparent text-slate-400 border-cyber-border'
                      }`}
                    >
                      Resolve
                    </button>
                  </div>
                </div>
              </div>
            ))}
            {reports.length === 0 && (
              <div className="p-8 text-center text-slate-500 text-xs">No threat reports filed yet.</div>
            )}
          </div>
        </div>
      )}

      {/* ====================================================
          TAB 4: CONTENT BUILDER
          ==================================================== */}
      {activeTab === 'Content Builder' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          
          {/* Add Course Form */}
          <form onSubmit={handleAddCourse} className="glass-card rounded-2xl p-6 border-cyber-border/40 space-y-4">
            <h4 className="text-xs font-bold text-white font-mono uppercase tracking-widest border-b border-cyber-border/20 pb-2">
              Add New Course Curriculum
            </h4>

            <div>
              <label className="text-[9px] font-bold text-slate-500 uppercase block mb-1">Course Title</label>
              <input
                type="text"
                required
                value={courseTitle}
                onChange={(e) => setCourseTitle(e.target.value)}
                placeholder="e.g. Mobile Threat Vectors"
                className="block w-full rounded-lg border border-cyber-border bg-[#030712]/50 px-3 py-2 text-xs text-white focus:border-cyber-blue focus:outline-none"
              />
            </div>

            <div>
              <label className="text-[9px] font-bold text-slate-500 uppercase block mb-1">Curriculum Level</label>
              <select
                value={courseLevel}
                onChange={(e) => setCourseLevel(e.target.value)}
                className="block w-full rounded-lg border border-cyber-border bg-[#030712] px-3 py-2 text-xs text-white focus:border-cyber-blue focus:outline-none"
              >
                <option value="Beginner">Beginner</option>
                <option value="Intermediate">Intermediate</option>
                <option value="Advanced">Advanced</option>
              </select>
            </div>

            <div>
              <label className="text-[9px] font-bold text-slate-500 uppercase block mb-1">Category Domain</label>
              <input
                type="text"
                required
                value={courseCat}
                onChange={(e) => setCourseCat(e.target.value)}
                placeholder="e.g. Mobile Security"
                className="block w-full rounded-lg border border-cyber-border bg-[#030712]/50 px-3 py-2 text-xs text-white focus:border-cyber-blue focus:outline-none"
              />
            </div>

            <div>
              <label className="text-[9px] font-bold text-slate-500 uppercase block mb-1">Overview Description</label>
              <textarea
                required
                rows="3"
                value={courseDesc}
                onChange={(e) => setCourseDesc(e.target.value)}
                placeholder="Provide a summary of the curriculum."
                className="block w-full rounded-lg border border-cyber-border bg-[#030712]/50 px-3 py-2 text-xs text-white focus:border-cyber-blue focus:outline-none"
              />
            </div>

            <button
              type="submit"
              className="w-full rounded-lg bg-cyber-blue py-2 text-xs font-bold text-black shadow-neon-blue"
            >
              Add Course
            </button>
          </form>

          {/* Add Lesson Form */}
          <form onSubmit={handleAddLesson} className="glass-card rounded-2xl p-6 border-cyber-border/40 space-y-4">
            <h4 className="text-xs font-bold text-white font-mono uppercase tracking-widest border-b border-cyber-border/20 pb-2">
              Append Lesson Section
            </h4>

            <div>
              <label className="text-[9px] font-bold text-slate-500 uppercase block mb-1">Target Course</label>
              <select
                value={targetCourseId}
                onChange={(e) => setTargetCourseId(e.target.value)}
                className="block w-full rounded-lg border border-cyber-border bg-[#030712] px-3 py-2 text-xs text-white focus:border-cyber-blue focus:outline-none"
              >
                {courses.map(c => (
                  <option key={c._id} value={c._id}>{c.title}</option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-3 gap-2">
              <div className="col-span-2">
                <label className="text-[9px] font-bold text-slate-500 uppercase block mb-1">Lesson Title</label>
                <input
                  type="text"
                  required
                  value={lessonTitle}
                  onChange={(e) => setLessonTitle(e.target.value)}
                  placeholder="e.g. SIM Swapping"
                  className="block w-full rounded-lg border border-cyber-border bg-[#030712]/50 px-3 py-2 text-xs text-white focus:border-cyber-blue focus:outline-none"
                />
              </div>
              <div>
                <label className="text-[9px] font-bold text-slate-500 uppercase block mb-1">Order Index</label>
                <input
                  type="number"
                  required
                  value={lessonOrder}
                  onChange={(e) => setLessonOrder(e.target.value)}
                  className="block w-full rounded-lg border border-cyber-border bg-[#030712]/50 px-3 py-2 text-xs text-white focus:border-cyber-blue focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="text-[9px] font-bold text-slate-500 uppercase block mb-1">Brief Description</label>
              <input
                type="text"
                required
                value={lessonDesc}
                onChange={(e) => setLessonDesc(e.target.value)}
                placeholder="Overview of the lesson"
                className="block w-full rounded-lg border border-cyber-border bg-[#030712]/50 px-3 py-2 text-xs text-white focus:border-cyber-blue focus:outline-none"
              />
            </div>

            <div>
              <label className="text-[9px] font-bold text-slate-500 uppercase block mb-1">Detailed Content Textbook (Text / Markdown)</label>
              <textarea
                required
                rows="4"
                value={lessonContent}
                onChange={(e) => setLessonContent(e.target.value)}
                placeholder="Enter detailed educational paragraphs."
                className="block w-full rounded-lg border border-cyber-border bg-[#030712]/50 px-3 py-2 text-xs text-white focus:border-cyber-blue focus:outline-none font-mono"
              />
            </div>

            <button
              type="submit"
              className="w-full rounded-lg bg-cyber-blue py-2 text-xs font-bold text-black shadow-neon-blue"
            >
              Add Lesson
            </button>
          </form>

        </div>
      )}

    </div>
  );
};

export default AdminPanel;
