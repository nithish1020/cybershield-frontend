import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import { BookOpen, Award, CheckCircle, ChevronRight } from 'lucide-react';

const Courses = () => {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState('Beginner');

  useEffect(() => {
    const fetchCourses = async () => {
      try {
        const res = await api.get('/api/courses');
        if (res.data.success) {
          setCourses(res.data.data);
        }
      } catch (err) {
        setError('Failed to retrieve courses.');
      } finally {
        setLoading(false);
      }
    };
    fetchCourses();
  }, []);

  if (loading) {
    return (
      <div className="flex h-96 items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-cyber-blue border-t-transparent" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="glass-card rounded-xl p-6 border-red-500/20 bg-red-500/5 text-red-400">
        <p>{error}</p>
      </div>
    );
  }

  const levels = ['Beginner', 'Intermediate', 'Advanced'];
  const filteredCourses = courses.filter(c => c.level === activeTab);

  const getLevelColor = (level) => {
    switch (level) {
      case 'Beginner':
        return 'text-emerald-400 bg-emerald-500/10 border border-emerald-500/20';
      case 'Intermediate':
        return 'text-yellow-400 bg-yellow-500/10 border border-yellow-500/20';
      default:
        return 'text-red-400 bg-red-500/10 border border-red-500/20';
    }
  };

  return (
    <div className="space-y-8 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-white sm:text-3xl">Awareness Curriculums</h1>
        <p className="text-sm text-slate-400">Select a level and proceed through the security training program.</p>
      </div>

      {/* Tabs */}
      <div className="flex space-x-2 border-b border-cyber-border/40 pb-2">
        {levels.map((lvl) => (
          <button
            key={lvl}
            onClick={() => setActiveTab(lvl)}
            className={`px-4 py-2 text-sm font-bold font-mono transition-all rounded-t-lg border-b-2 ${
              activeTab === lvl
                ? 'border-cyber-blue text-cyber-blue bg-cyber-blue/5'
                : 'border-transparent text-slate-400 hover:text-white'
            }`}
          >
            {lvl} Level
          </button>
        ))}
      </div>

      {/* Course List */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {filteredCourses.length > 0 ? (
          filteredCourses.map((course) => {
            const pct = course.progress?.progressPercentage || 0;
            const completed = course.progress?.isCompleted || false;

            return (
              <div
                key={course._id}
                className={`glass-card rounded-2xl p-6 flex flex-col justify-between transition-all duration-300 relative border ${
                  completed ? 'border-cyber-neonGreen/30' : 'border-cyber-border'
                } glass-card-hover`}
              >
                {/* Header indicators */}
                <div className="flex items-center justify-between mb-4">
                  <span className={`px-2.5 py-0.5 rounded text-[10px] font-bold font-mono uppercase ${getLevelColor(course.level)}`}>
                    {course.level}
                  </span>
                  <span className="text-[10px] text-slate-500 font-mono uppercase tracking-widest">{course.category}</span>
                </div>

                <div className="flex-1 mb-6">
                  <div className="flex items-center space-x-2 mb-2">
                    <h3 className="text-lg font-bold text-white leading-tight">{course.title}</h3>
                    {completed && <CheckCircle className="h-5 w-5 text-cyber-neonGreen shrink-0" />}
                  </div>
                  <p className="text-xs text-slate-400 leading-relaxed">{course.description}</p>
                </div>

                {/* Progress Indicators */}
                <div className="space-y-4 pt-4 border-t border-cyber-border/40">
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-slate-400">Course Progress:</span>
                    <span className={`font-mono font-bold ${completed ? 'text-cyber-neonGreen' : 'text-cyber-blue'}`}>
                      {pct}%
                    </span>
                  </div>
                  
                  {/* Progress Bar */}
                  <div className="w-full bg-[#030712] rounded-full h-1.5 overflow-hidden border border-cyber-border/50">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${
                        completed ? 'bg-cyber-neonGreen shadow-neon-green' : 'bg-cyber-blue shadow-neon-blue'
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>

                  {/* Actions buttons */}
                  <div className="flex items-center space-x-2 pt-2">
                    <Link
                      to={`/lessons/${course._id}`}
                      className="flex-1 text-center bg-cyber-navy/80 hover:bg-[#0c182c] border border-cyber-border text-white text-xs font-bold py-2 rounded-lg transition-colors flex items-center justify-center space-x-1"
                    >
                      <BookOpen className="h-3.5 w-3.5" />
                      <span>{pct > 0 ? 'Resume Lessons' : 'Study Course'}</span>
                    </Link>

                    {completed ? (
                      <Link
                        to="/certificates"
                        className="bg-cyber-neonGreen/10 border border-cyber-neonGreen/30 hover:bg-cyber-neonGreen/20 text-cyber-neonGreen text-xs font-bold px-3 py-2 rounded-lg transition-colors flex items-center justify-center"
                        title="View Certificate"
                      >
                        <Award className="h-4 w-4" />
                      </Link>
                    ) : (
                      <Link
                        to={`/quiz/${course._id}`}
                        className={`px-3 py-2 text-xs font-bold rounded-lg transition-all flex items-center justify-center ${
                          pct === 100
                            ? 'bg-cyber-blue text-black shadow-neon-blue'
                            : 'bg-slate-900 border border-slate-800 text-slate-500 cursor-not-allowed'
                        }`}
                        title={pct === 100 ? 'Take Course Quiz' : 'Complete lessons to unlock quiz'}
                        onClick={(e) => pct < 100 && e.preventDefault()}
                      >
                        <ChevronRight className="h-4 w-4" />
                      </Link>
                    )}
                  </div>
                </div>
              </div>
            );
          })
        ) : (
          <div className="col-span-2 text-center py-12 glass-card rounded-xl text-slate-500">
            No courses found under this level.
          </div>
        )}
      </div>
    </div>
  );
};

export default Courses;
