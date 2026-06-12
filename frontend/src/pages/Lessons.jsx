import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import api from '../services/api';
import {
  ChevronLeft,
  ChevronRight,
  BookOpen,
  Award,
  AlertTriangle,
  Lightbulb,
  CheckCircle2,
  ShieldCheck,
  Zap
} from 'lucide-react';

const Lessons = () => {
  const { id: courseId } = useParams();
  const navigate = useNavigate();
  const [course, setCourse] = useState(null);
  const [lessons, setLessons] = useState([]);
  const [activeIndex, setActiveIndex] = useState(0);
  const [completedList, setCompletedList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Completion alerts
  const [completionModal, setCompletionModal] = useState(null);

  useEffect(() => {
    const fetchCourseAndLessons = async () => {
      try {
        const res = await api.get(`/api/courses/${courseId}`);
        if (res.data.success) {
          setCourse(res.data.data);
          setLessons(res.data.data.lessons || []);
          setCompletedList(res.data.data.progress?.completedLessons || []);
          
          // Find first uncompleted lesson to set as activeIndex
          const completedSet = new Set(res.data.data.progress?.completedLessons || []);
          const firstUncompleted = (res.data.data.lessons || []).findIndex(l => !completedSet.has(l._id));
          if (firstUncompleted !== -1) {
            setActiveIndex(firstUncompleted);
          }
        }
      } catch (err) {
        setError('Failed to fetch course lessons.');
      } finally {
        setLoading(false);
      }
    };
    fetchCourseAndLessons();
  }, [courseId]);

  if (loading) {
    return (
      <div className="flex h-96 items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-cyber-blue border-t-transparent" />
      </div>
    );
  }

  if (error || !course || lessons.length === 0) {
    return (
      <div className="glass-card rounded-xl p-6 border-red-500/20 bg-red-500/5 text-red-400">
        <p>{error || 'No lessons found for this curriculum.'}</p>
        <Link to="/courses" className="mt-4 inline-flex items-center text-xs text-cyber-blue hover:underline">
          <ChevronLeft className="h-4 w-4" /> Back to courses
        </Link>
      </div>
    );
  }

  const currentLesson = lessons[activeIndex];
  const isCompleted = completedList.includes(currentLesson?._id);

  const handleCompleteAndNext = async () => {
    try {
      const res = await api.post(`/api/lessons/${currentLesson._id}/complete`);
      if (res.data.success) {
        // Add to local completed list
        if (!completedList.includes(currentLesson._id)) {
          setCompletedList([...completedList, currentLesson._id]);
        }

        // Check if course completed
        if (res.data.data.newlyCompleted) {
          setCompletionModal({
            certificate: res.data.data.certificate,
            badge: res.data.data.badgeEarned,
            scoreReward: 15
          });

          // Sync score in local storage
          const userObj = JSON.parse(localStorage.getItem('cybershield_user') || '{}');
          userObj.securityScore = Math.min(100, (userObj.securityScore || 100) + 15);
          if (res.data.data.badgeEarned && !userObj.badges.includes(res.data.data.badgeEarned)) {
            userObj.badges.push(res.data.data.badgeEarned);
          }
          localStorage.setItem('cybershield_user', JSON.stringify(userObj));
        } else {
          // Move to next lesson if available
          if (activeIndex < lessons.length - 1) {
            setActiveIndex(activeIndex + 1);
          }
        }
      }
    } catch (err) {
      console.error('Failed to update lesson completion status:', err);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 animate-fade-in">
      
      {/* Sidebar Chapters Navigation */}
      <div className="glass-card rounded-2xl p-5 lg:col-span-1 space-y-4 h-fit">
        <div className="pb-3 border-b border-cyber-border/40">
          <Link to="/courses" className="flex items-center text-xs text-slate-400 hover:text-cyber-blue transition-colors mb-2">
            <ChevronLeft className="h-4 w-4" /> Back to Curriculums
          </Link>
          <h2 className="text-sm font-bold text-white leading-tight font-mono">{course.title}</h2>
          <span className="text-[10px] text-slate-500 font-mono">CHAPTERS & PROGRESS</span>
        </div>

        <nav className="space-y-1">
          {lessons.map((lesson, idx) => {
            const completed = completedList.includes(lesson._id);
            const active = idx === activeIndex;

            return (
              <button
                key={lesson._id}
                onClick={() => setActiveIndex(idx)}
                className={`w-full text-left rounded-lg p-2.5 text-xs transition-all flex items-start space-x-2 border ${
                  active
                    ? 'bg-cyber-blue/10 text-cyber-blue border-cyber-blue/20 shadow-[0_0_10px_rgba(0,242,254,0.05)]'
                    : 'text-slate-400 hover:bg-slate-900/50 hover:text-white border-transparent'
                }`}
              >
                <div className="mt-0.5 shrink-0">
                  {completed ? (
                    <CheckCircle2 className="h-4 w-4 text-cyber-neonGreen" />
                  ) : (
                    <BookOpen className="h-4 w-4" />
                  )}
                </div>
                <div>
                  <p className="font-semibold line-clamp-1">{lesson.title}</p>
                  <span className="text-[9px] text-slate-500 font-mono">Section {lesson.order}</span>
                </div>
              </button>
            );
          })}
        </nav>

        {/* Action center at bottom of chapters bar */}
        {completedList.length === lessons.length && (
          <div className="pt-4 border-t border-cyber-border/40 space-y-2">
            <div className="bg-cyber-neonGreen/10 border border-cyber-neonGreen/20 rounded-lg p-3 text-center">
              <ShieldCheck className="h-6 w-6 text-cyber-neonGreen mx-auto mb-1 animate-pulse" />
              <p className="text-[10px] text-cyber-neonGreen font-mono font-bold uppercase">MODULE COMPLETED</p>
            </div>
            <Link
              to={`/quiz/${courseId}`}
              className="block text-center bg-cyber-blue text-black font-bold text-xs py-2 rounded-lg shadow-neon-blue transition-transform hover:scale-102"
            >
              Take Module Assessment
            </Link>
          </div>
        )}
      </div>

      {/* Main Chapter Content View */}
      <div className="glass-card rounded-2xl p-6 lg:col-span-3 space-y-6 flex flex-col justify-between">
        
        {/* Lesson Header */}
        <div className="pb-4 border-b border-cyber-border/40">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[10px] font-mono text-cyber-blue bg-cyber-blue/5 border border-cyber-blue/20 px-2 py-0.5 rounded uppercase">
              Section {currentLesson.order} of {lessons.length}
            </span>
            {isCompleted && (
              <span className="text-[10px] font-mono text-cyber-neonGreen bg-cyber-neonGreen/5 border border-cyber-neonGreen/20 px-2 py-0.5 rounded uppercase">
                Completed
              </span>
            )}
          </div>
          <h2 className="text-xl font-bold text-white sm:text-2xl leading-tight">{currentLesson.title}</h2>
          <p className="text-xs text-slate-400 mt-1 italic">{currentLesson.description}</p>
        </div>

        {/* Text Content */}
        <div className="prose prose-invert max-w-none text-slate-300 text-sm leading-relaxed whitespace-pre-line space-y-4">
          {currentLesson.content}
        </div>

        {/* Columns: Incident examples & tips */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-6 border-t border-cyber-border/40">
          {/* Examples */}
          <div className="bg-[#ef4444]/5 border border-red-500/20 rounded-xl p-4 space-y-2">
            <div className="flex items-center space-x-1.5 text-red-400">
              <AlertTriangle className="h-4 w-4 shrink-0" />
              <h4 className="text-xs font-bold font-mono uppercase">Real Incident Example</h4>
            </div>
            <ul className="list-disc pl-4 text-xs text-slate-400 space-y-2">
              {currentLesson.examples?.map((ex, i) => (
                <li key={i}>{ex}</li>
              ))}
            </ul>
          </div>

          {/* Tips */}
          <div className="bg-cyber-neonGreen/5 border border-cyber-neonGreen/20 rounded-xl p-4 space-y-2">
            <div className="flex items-center space-x-1.5 text-cyber-neonGreen">
              <Lightbulb className="h-4 w-4 shrink-0" />
              <h4 className="text-xs font-bold font-mono uppercase">Takeaway Security Tips</h4>
            </div>
            <ul className="list-disc pl-4 text-xs text-slate-400 space-y-2">
              {currentLesson.tips?.map((tip, i) => (
                <li key={i}>{tip}</li>
              ))}
            </ul>
          </div>
        </div>

        {/* Navigation Controls */}
        <div className="flex items-center justify-between pt-6 border-t border-cyber-border/40 mt-8">
          <button
            onClick={() => setActiveIndex(activeIndex - 1)}
            disabled={activeIndex === 0}
            className="flex items-center space-x-1 rounded-lg border border-cyber-border bg-cyber-navy/40 px-4 py-2 text-xs font-semibold text-white transition-all hover:bg-cyber-navy/80 disabled:opacity-30 disabled:hover:bg-transparent"
          >
            <ChevronLeft className="h-4 w-4" />
            <span>Previous</span>
          </button>

          {isCompleted ? (
            activeIndex < lessons.length - 1 ? (
              <button
                onClick={() => setActiveIndex(activeIndex + 1)}
                className="flex items-center space-x-1 rounded-lg bg-cyber-blue px-5 py-2 text-xs font-bold text-black shadow-neon-blue transition-all"
              >
                <span>Next Section</span>
                <ChevronRight className="h-4 w-4" />
              </button>
            ) : (
              <Link
                to={`/quiz/${courseId}`}
                className="flex items-center space-x-1 rounded-lg bg-cyber-neonGreen px-5 py-2 text-xs font-bold text-black shadow-neon-green transition-all"
              >
                <span>Take Assessment</span>
                <Zap className="h-4 w-4" />
              </Link>
            )
          ) : (
            <button
              onClick={handleCompleteAndNext}
              className="flex items-center space-x-1 rounded-lg bg-cyber-blue px-6 py-2 text-xs font-bold text-black shadow-neon-blue transition-all hover:scale-102"
            >
              <span>Complete & Continue</span>
              <ChevronRight className="h-4 w-4 animate-ping" />
            </button>
          )}
        </div>

      </div>

      {/* Completion Modal */}
      {completionModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#030712]/85 p-4 backdrop-blur-sm animate-fade-in">
          <div className="glass-card max-w-md w-full rounded-2xl p-6 border-cyber-neonGreen/30 relative text-center space-y-6">
            <div className="absolute top-0 right-0 h-16 w-16 bg-cyber-neonGreen/5 blur-xl rounded-full" />
            
            <div className="h-16 w-16 rounded-full bg-cyber-neonGreen/10 border border-cyber-neonGreen/20 flex items-center justify-center mx-auto shadow-neon-green">
              <Award className="h-8 w-8 text-cyber-neonGreen animate-pulse" />
            </div>

            <div className="space-y-2">
              <h3 className="text-xl font-bold text-white">Course Completed!</h3>
              <p className="text-xs text-slate-400">
                You have successfully completed all lessons in <span className="text-white font-semibold">{course.title}</span>.
              </p>
            </div>

            <div className="bg-[#030712]/50 border border-cyber-border rounded-xl p-4 text-left space-y-2.5">
              <div className="flex justify-between items-center text-xs">
                <span className="text-slate-400 font-mono">Security Score Boost:</span>
                <span className="text-cyber-neonGreen font-bold font-mono">+{completionModal.scoreReward} XP</span>
              </div>
              {completionModal.badge && (
                <div className="flex justify-between items-center text-xs">
                  <span className="text-slate-400 font-mono">New Badge Unlocked:</span>
                  <span className="text-cyber-blue font-bold font-mono">{completionModal.badge}</span>
                </div>
              )}
              <div className="flex justify-between items-center text-xs">
                <span className="text-slate-400 font-mono">Certificate Serial:</span>
                <span className="text-slate-200 font-mono text-[10px] bg-slate-900 border border-slate-800 px-1.5 py-0.5 rounded">
                  {completionModal.certificate?.certificateId}
                </span>
              </div>
            </div>

            <div className="flex gap-2">
              <Link
                to="/certificates"
                onClick={() => setCompletionModal(null)}
                className="flex-1 bg-cyber-navy/80 hover:bg-cyber-navy text-white text-xs font-bold py-2.5 rounded-lg border border-cyber-border transition-colors text-center"
              >
                View Certificate
              </Link>
              <button
                onClick={() => {
                  setCompletionModal(null);
                  if (completedList.length === lessons.length) {
                    navigate(`/quiz/${courseId}`);
                  }
                }}
                className="flex-1 bg-cyber-blue text-black font-bold text-xs py-2.5 rounded-lg shadow-neon-blue transition-transform hover:scale-102"
              >
                Take Assessment Quiz
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

export default Lessons;
