import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../services/api';
import {
  ChevronLeft,
  ChevronRight,
  Shield,
  Timer,
  AlertCircle,
  CheckCircle,
  XCircle,
  HelpCircle,
  RefreshCw
} from 'lucide-react';

const Quiz = () => {
  const { courseId } = useParams();
  const [quiz, setQuiz] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Quiz state
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState({});
  const [timeLeft, setTimeLeft] = useState(300); // 5 mins default
  const [quizFinished, setQuizFinished] = useState(false);
  const [result, setResult] = useState(null);
  
  // Timer active flag
  const [timerActive, setTimerActive] = useState(false);

  useEffect(() => {
    const fetchQuiz = async () => {
      try {
        const res = await api.get(`/api/quizzes/course/${courseId}`);
        if (res.data.success) {
          setQuiz(res.data.data);
          setTimeLeft(res.data.data.timeLimit || 300);
          setTimerActive(true);
        }
      } catch (err) {
        setError(err.response?.data?.error || 'No quiz configured for this course yet.');
      } finally {
        setLoading(false);
      }
    };
    fetchQuiz();
  }, [courseId]);

  // Countdown effect
  useEffect(() => {
    let interval = null;
    if (timerActive && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft(t => t - 1);
      }, 1000);
    } else if (timeLeft === 0 && timerActive) {
      setTimerActive(false);
      handleAutoSubmit();
    }
    return () => clearInterval(interval);
  }, [timerActive, timeLeft]);

  const handleSelectOption = (optIdx) => {
    if (quizFinished) return;
    setSelectedAnswers({
      ...selectedAnswers,
      [currentIdx]: optIdx
    });
  };

  const handleAutoSubmit = () => {
    handleSubmit();
  };

  const handleSubmit = async () => {
    setTimerActive(false);
    
    // Construct answers array matching question index
    const answersArray = quiz.questions.map((_, idx) => 
      selectedAnswers[idx] !== undefined ? selectedAnswers[idx] : -1
    );

    try {
      setLoading(true);
      const res = await api.post(`/api/quizzes/${quiz._id}/submit`, { answers: answersArray });
      if (res.data.success) {
        setResult(res.data.data);
        setQuizFinished(true);
      }
    } catch (err) {
      setError('Failed to submit answers.');
    } finally {
      setLoading(false);
    }
  };

  const handleRetry = () => {
    setSelectedAnswers({});
    setCurrentIdx(0);
    setTimeLeft(quiz.timeLimit || 300);
    setQuizFinished(false);
    setResult(null);
    setTimerActive(true);
  };

  if (loading && !quiz) {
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
        <Link to="/courses" className="mt-4 inline-flex items-center text-xs text-cyber-blue hover:underline">
          <ChevronLeft className="h-4 w-4" /> Back to courses
        </Link>
      </div>
    );
  }

  const currentQuestion = quiz.questions[currentIdx];
  const totalQuestions = quiz.questions.length;
  
  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6 animate-fade-in">
      
      {/* Header */}
      <div className="flex items-center justify-between pb-4 border-b border-cyber-border/40">
        <div>
          <Link to="/courses" className="flex items-center text-xs text-slate-400 hover:text-cyber-blue transition-colors mb-1">
            <ChevronLeft className="h-4 w-4" /> Exit Assessment
          </Link>
          <h2 className="text-xl font-bold text-white leading-tight font-mono">{quiz.title}</h2>
        </div>
        
        {!quizFinished && (
          <div className="flex items-center space-x-2 rounded-lg bg-cyber-navy/80 px-3 py-1.5 border border-cyber-border">
            <Timer className={`h-4 w-4 ${timeLeft < 60 ? 'text-red-500 animate-pulse' : 'text-cyber-blue'}`} />
            <span className={`font-mono text-sm font-bold ${timeLeft < 60 ? 'text-red-400' : 'text-slate-200'}`}>
              {formatTime(timeLeft)}
            </span>
          </div>
        )}
      </div>

      {/* QUIZ PORTAL WINDOW */}
      {!quizFinished ? (
        <div className="glass-card rounded-2xl p-6 border-cyber-blue/20 relative overflow-hidden space-y-6">
          <div className="absolute top-0 right-0 h-16 w-16 bg-cyber-blue/5 blur-xl rounded-full" />
          
          {/* Question HUD */}
          <div className="flex justify-between items-center text-xs">
            <span className="text-slate-400 font-mono">QUESTION {currentIdx + 1} OF {totalQuestions}</span>
            <span className="text-cyber-blue font-mono font-semibold">Assessment Active</span>
          </div>

          <div className="space-y-4">
            <h3 className="text-base font-bold text-white leading-relaxed">{currentQuestion.questionText}</h3>
            
            {/* Options list */}
            <div className="space-y-2.5 pt-2">
              {currentQuestion.options.map((option, optIdx) => {
                const isSelected = selectedAnswers[currentIdx] === optIdx;
                return (
                  <button
                    key={optIdx}
                    onClick={() => handleSelectOption(optIdx)}
                    className={`w-full text-left rounded-xl p-4 text-xs transition-all flex items-center justify-between border ${
                      isSelected
                        ? 'bg-cyber-blue/10 text-cyber-blue border-cyber-blue/40 shadow-[0_0_12px_rgba(0,242,254,0.08)]'
                        : 'bg-slate-900/40 hover:bg-[#0c182c] border-cyber-border text-slate-300'
                    }`}
                  >
                    <span>{option}</span>
                    <div className={`h-4 w-4 rounded-full border flex items-center justify-center shrink-0 ml-4 ${
                      isSelected ? 'border-cyber-blue bg-cyber-blue/10' : 'border-slate-700'
                    }`}>
                      {isSelected && <div className="h-2 w-2 rounded-full bg-cyber-blue" />}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Navigation Controls */}
          <div className="flex items-center justify-between pt-6 border-t border-cyber-border/40">
            <button
              onClick={() => setCurrentIdx(currentIdx - 1)}
              disabled={currentIdx === 0}
              className="flex items-center space-x-1 rounded-lg border border-cyber-border bg-cyber-navy/40 px-4 py-2 text-xs font-semibold text-white transition-all hover:bg-cyber-navy/80 disabled:opacity-30 disabled:hover:bg-transparent"
            >
              <ChevronLeft className="h-4 w-4" />
              <span>Back</span>
            </button>

            {currentIdx < totalQuestions - 1 ? (
              <button
                onClick={() => setCurrentIdx(currentIdx + 1)}
                className="flex items-center space-x-1 rounded-lg border border-cyber-border bg-cyber-navy/40 px-4 py-2 text-xs font-semibold text-white transition-all hover:bg-cyber-navy/80"
              >
                <span>Next</span>
                <ChevronRight className="h-4 w-4" />
              </button>
            ) : (
              <button
                onClick={handleSubmit}
                className="flex items-center space-x-1 rounded-lg bg-cyber-blue px-6 py-2 text-xs font-bold text-black shadow-neon-blue transition-transform hover:scale-102"
              >
                <span>Submit Assessment</span>
              </button>
            )}
          </div>
        </div>
      ) : (
        /* QUIZ RESULTS HUD */
        <div className="glass-card rounded-2xl p-6 border-cyber-blue/20 relative overflow-hidden space-y-6">
          <div className="absolute top-0 right-0 h-16 w-16 bg-cyber-blue/5 blur-xl rounded-full" />
          
          <div className="text-center space-y-4">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border bg-[#030712]">
              {result.passed ? (
                <CheckCircle className="h-10 w-10 text-cyber-neonGreen drop-shadow-[0_0_8px_rgba(57,255,20,0.4)]" />
              ) : (
                <XCircle className="h-10 w-10 text-red-500 drop-shadow-[0_0_8px_rgba(239,68,68,0.4)]" />
              )}
            </div>

            <div className="space-y-1">
              <h3 className="text-xl font-bold text-white font-mono uppercase tracking-wide">
                {result.passed ? 'Assessment Passed' : 'Assessment Failed'}
              </h3>
              <p className="text-xs text-slate-400">
                Passing threshold: 70% | Attempts logged: {result.attempts}
              </p>
            </div>

            {/* Score HUD Display */}
            <div className="inline-flex flex-col items-center justify-center bg-[#030712] border border-cyber-border px-8 py-4 rounded-2xl">
              <span className={`text-4xl font-extrabold font-mono ${result.passed ? 'text-cyber-neonGreen' : 'text-red-500'}`}>
                {result.score}%
              </span>
              <span className="text-[10px] text-slate-500 font-mono uppercase mt-1">
                {result.correctCount} / {result.totalQuestions} Correct
              </span>
            </div>

            {result.passed ? (
              <div className="rounded-xl border border-cyber-neonGreen/30 bg-cyber-neonGreen/5 p-4 text-xs text-cyber-neonGreen max-w-md mx-auto">
                <p className="font-semibold">Congratulations! Clearance Granted.</p>
                <p className="text-[10px] text-slate-400 mt-1">
                  Your Cybersecurity Standing has been upgraded to <span className="text-white">+{result.newSecurityScore}</span>.
                </p>
              </div>
            ) : (
              <div className="rounded-xl border border-red-500/30 bg-red-500/5 p-4 text-xs text-red-400 max-w-md mx-auto">
                <p className="font-semibold">Review Required.</p>
                <p className="text-[10px] text-slate-400 mt-1">
                  You did not meet the 70% passing threshold. Your standing score dropped by 5 points.
                </p>
              </div>
            )}
          </div>

          {/* Breakdown / Review list */}
          <div className="space-y-3 pt-4 border-t border-cyber-border/40">
            <h4 className="text-xs font-bold text-white font-mono uppercase tracking-wider">Review Summary</h4>
            <div className="space-y-2">
              {result.breakdown?.map((qReview, idx) => (
                <div
                  key={idx}
                  className={`rounded-xl border p-3.5 text-xs flex justify-between items-start ${
                    qReview.isCorrect
                      ? 'bg-cyber-neonGreen/5 border-cyber-neonGreen/10 text-slate-300'
                      : 'bg-red-500/5 border-red-500/10 text-slate-300'
                  }`}
                >
                  <div className="space-y-1">
                    <p className="font-semibold text-white">{idx + 1}. {qReview.questionText}</p>
                    <p className="text-[10px] text-slate-400">
                      Your answer:{' '}
                      <span className={qReview.isCorrect ? 'text-cyber-neonGreen font-semibold' : 'text-red-400 font-semibold'}>
                        {qReview.userAnswer !== -1 ? quiz.questions[idx].options[qReview.userAnswer] : 'Skipped'}
                      </span>
                    </p>
                    {!qReview.isCorrect && (
                      <p className="text-[10px] text-cyber-neonGreen font-semibold">
                        Correct answer: {quiz.questions[idx].options[qReview.correctAnswer]}
                      </p>
                    )}
                  </div>
                  {qReview.isCorrect ? (
                    <CheckCircle className="h-4 w-4 text-cyber-neonGreen shrink-0 ml-4" />
                  ) : (
                    <XCircle className="h-4 w-4 text-red-500 shrink-0 ml-4" />
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-2 pt-4 border-t border-cyber-border/40">
            <Link
              to="/courses"
              className="flex-1 bg-cyber-navy/80 hover:bg-cyber-navy text-white text-xs font-bold py-2.5 rounded-lg border border-cyber-border transition-colors text-center"
            >
              Return to courses
            </Link>
            {!result.passed && (
              <button
                onClick={handleRetry}
                className="flex-1 bg-cyber-blue text-black font-bold text-xs py-2.5 rounded-lg shadow-neon-blue transition-transform hover:scale-102 flex items-center justify-center space-x-1.5"
              >
                <RefreshCw className="h-4 w-4" />
                <span>Retry Assessment</span>
              </button>
            )}
          </div>
        </div>
      )}

    </div>
  );
};

export default Quiz;
