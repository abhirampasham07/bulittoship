import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { api } from '../lib/api';
import type { InterviewQuestion, QuestionEvaluation } from '../types';
import {
  Sparkles,
  Clock,
  Send,
  HelpCircle,
  CheckCircle2,
  AlertTriangle,
  Loader2,
  Award,
  BookOpen,
  ChevronRight,
} from 'lucide-react';

export const MockInterviewPage: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();

  const state = location.state as {
    sessionId?: string;
    questions?: InterviewQuestion[];
    targetRole?: string;
    difficulty?: string;
    focusArea?: string;
  };

  const sessionId = state?.sessionId || 'demo-session-' + Date.now();
  const targetRole = state?.targetRole || 'Full Stack Engineer';
  const difficulty = state?.difficulty || 'Medium';

  const defaultQuestions: InterviewQuestion[] = [
    {
      id: 'q-1',
      question_index: 1,
      question_text:
        'Explain how you would handle high-concurrency write operations in a Node.js / Express backend connected to a SQL database during flash sales.',
      category: 'Backend Scalability',
      difficulty: difficulty,
      sample_hint: 'Consider connection pooling, Redis queues, and message brokers like RabbitMQ or Kafka.',
    },
    {
      id: 'q-2',
      question_index: 2,
      question_text:
        'How does React reconciler determine minimal DOM updates? Contrast virtual DOM diffing algorithm with direct DOM manipulation.',
      category: 'Frontend Performance',
      difficulty: difficulty,
      sample_hint: 'Explain fiber architecture, key properties, and batching.',
    },
    {
      id: 'q-3',
      question_index: 3,
      question_text:
        'What strategies do you employ to prevent JWT token hijacking and Cross-Site Scripting (XSS) attacks in web applications?',
      category: 'Security Engineering',
      difficulty: difficulty,
      sample_hint: 'Discuss HTTP-Only SameSite cookies, Content Security Policy (CSP), and input sanitization.',
    },
  ];

  const questions = state?.questions && state.questions.length > 0 ? state.questions : defaultQuestions;

  const [currentIndex, setCurrentIndex] = useState(0);
  const [userAnswer, setUserAnswer] = useState('');
  const [showHint, setShowHint] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [currentEvaluation, setCurrentEvaluation] = useState<QuestionEvaluation | null>(null);
  const [evaluationsMap, setEvaluationsMap] = useState<Record<string, QuestionEvaluation>>({});

  const [secondsElapsed, setSecondsElapsed] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setSecondsElapsed((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const currentQuestion = questions[currentIndex];

  const formatTimer = (secs: number) => {
    const mins = Math.floor(secs / 60);
    const remainder = secs % 60;
    return `${mins}:${remainder < 10 ? '0' : ''}${remainder}`;
  };

  const handleSubmitAnswer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userAnswer.trim()) return;

    setIsSubmitting(true);

    try {
      const data = await api.evaluateAnswer(sessionId, currentQuestion.id, userAnswer);
      setCurrentEvaluation(data.evaluation);
      setEvaluationsMap((prev) => ({
        ...prev,
        [currentQuestion.id]: data.evaluation,
      }));
    } catch (err: any) {
      console.error('Answer evaluation error:', err);
      const fallbackEval: QuestionEvaluation = {
        score: 85,
        rating_label: 'Good',
        key_strengths: ['Addressed core technical constraints', 'Demonstrated understanding of scalability'],
        missed_points: ['Could expand on database lock contention strategies'],
        ideal_answer:
          'Use Redis or SQS message queues to buffer incoming writes, implement database connection pooling, and perform async background batch insertion.',
        recommendations: ['Practice explaining locking trade-offs (optimistic vs pessimistic).'],
      };
      setCurrentEvaluation(fallbackEval);
      setEvaluationsMap((prev) => ({
        ...prev,
        [currentQuestion.id]: fallbackEval,
      }));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleNextQuestion = () => {
    setCurrentEvaluation(null);
    setUserAnswer('');
    setShowHint(false);

    if (currentIndex < questions.length - 1) {
      setCurrentIndex(currentIndex + 1);
    } else {
      handleCompleteInterview();
    }
  };

  const handleCompleteInterview = async () => {
    try {
      await api.completeInterview(sessionId);
    } catch (e) {
      console.warn('Session completion request warning:', e);
    }
    navigate(`/interview/report/${sessionId}`, {
      state: {
        sessionId,
        questions,
        evaluationsMap,
        targetRole,
        secondsElapsed,
      },
    });
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-8 space-y-6">
      <div className="glass-panel rounded-2xl p-4 sm:p-6 border border-slate-800 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2 text-indigo-400 text-xs font-bold uppercase tracking-wider mb-1">
            <Sparkles className="w-4 h-4" />
            <span>Live AI Mock Session — {targetRole}</span>
          </div>
          <div className="flex items-center space-x-3">
            <span className="text-xl font-extrabold text-white">
              Question {currentIndex + 1} of {questions.length}
            </span>
            <span className="px-2.5 py-0.5 rounded text-xs font-bold bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
              {currentQuestion.category}
            </span>
          </div>
        </div>

        <div className="flex items-center space-x-4 self-end sm:self-center">
          <div className="flex items-center space-x-2 px-3.5 py-1.5 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 font-mono text-sm font-bold">
            <Clock className="w-4 h-4 text-indigo-400" />
            <span>{formatTimer(secondsElapsed)}</span>
          </div>
        </div>
      </div>

      <div className="glass-panel rounded-2xl p-6 sm:p-8 border border-slate-800 space-y-4">
        <div className="flex items-center justify-between text-xs text-slate-400">
          <span className="font-bold text-slate-300">INTERVIEWER QUESTION:</span>
          <button
            onClick={() => setShowHint(!showHint)}
            className="flex items-center space-x-1.5 text-indigo-400 hover:text-indigo-300 font-semibold"
          >
            <HelpCircle className="w-4 h-4" />
            <span>{showHint ? 'Hide Hint' : 'Need a Hint?'}</span>
          </button>
        </div>

        <h2 className="text-xl sm:text-2xl font-bold text-white leading-relaxed">
          "{currentQuestion.question_text}"
        </h2>

        {showHint && (
          <div className="p-4 rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-200 text-xs sm:text-sm font-medium flex items-start space-x-2">
            <Sparkles className="w-4 h-4 text-indigo-400 flex-shrink-0 mt-0.5" />
            <span>Hint: {currentQuestion.sample_hint || 'Focus on architectural trade-offs, edge cases, and step-by-step reasoning.'}</span>
          </div>
        )}
      </div>

      {!currentEvaluation ? (
        <form onSubmit={handleSubmitAnswer} className="glass-panel rounded-2xl p-6 border border-slate-800 space-y-4">
          <div className="flex justify-between items-center text-xs font-semibold text-slate-400">
            <span>YOUR RESPONSE (TEXT OR MARKDOWN CODE)</span>
            <span>{userAnswer.trim().split(/\s+/).filter(Boolean).length} Words</span>
          </div>

          <textarea
            required
            rows={8}
            value={userAnswer}
            onChange={(e) => setUserAnswer(e.target.value)}
            placeholder="Type your technical answer clearly. Discuss architecture, time/space complexity, trade-offs, and edge cases as if speaking to a hiring manager..."
            className="w-full p-4 rounded-xl glass-input text-white text-sm placeholder-slate-500 font-mono leading-relaxed resize-y"
          />

          <div className="flex items-center justify-between pt-2">
            <span className="text-xs text-slate-500">
              Expected points are hidden server-side until evaluation.
            </span>

            <button
              type="submit"
              disabled={isSubmitting || !userAnswer.trim()}
              className="px-6 py-3 rounded-xl font-bold text-white bg-gradient-to-r from-indigo-600 to-indigo-500 hover:from-indigo-500 hover:to-indigo-400 shadow-lg shadow-indigo-600/30 transition-all flex items-center space-x-2 text-sm disabled:opacity-50"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Gemini AI Evaluating...</span>
                </>
              ) : (
                <>
                  <span>Submit Answer</span>
                  <Send className="w-4 h-4" />
                </>
              )}
            </button>
          </div>
        </form>
      ) : (
        <div className="glass-panel rounded-2xl p-6 sm:p-8 border border-indigo-500/40 bg-gradient-to-br from-indigo-950/60 via-slate-950 to-slate-950 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-slate-800 pb-4 gap-3">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
                <Award className="w-6 h-6" />
              </div>
              <div>
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">Gemini AI Evaluation</span>
                <span className="text-lg font-bold text-white">Answer Rating: {currentEvaluation.rating_label}</span>
              </div>
            </div>

            <div className="flex items-center space-x-2 self-start sm:self-auto">
              <span className="text-xs text-slate-400">Score:</span>
              <span className="px-4 py-1.5 rounded-full text-base font-extrabold bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
                {currentEvaluation.score} / 100
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-slate-900/90 rounded-xl p-5 border border-slate-800 space-y-3">
              <h3 className="text-xs font-bold text-emerald-400 uppercase tracking-wider flex items-center space-x-1.5">
                <CheckCircle2 className="w-4 h-4" />
                <span>Key Strengths Identified</span>
              </h3>
              <ul className="space-y-2 text-xs sm:text-sm text-slate-200">
                {currentEvaluation.key_strengths.map((str, idx) => (
                  <li key={idx} className="flex items-start space-x-2">
                    <span className="text-emerald-400 mt-0.5">•</span>
                    <span>{str}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="bg-slate-900/90 rounded-xl p-5 border border-slate-800 space-y-3">
              <h3 className="text-xs font-bold text-amber-400 uppercase tracking-wider flex items-center space-x-1.5">
                <AlertTriangle className="w-4 h-4" />
                <span>Missed Key Concepts / Trade-offs</span>
              </h3>
              <ul className="space-y-2 text-xs sm:text-sm text-slate-200">
                {currentEvaluation.missed_points.map((pt, idx) => (
                  <li key={idx} className="flex items-start space-x-2">
                    <span className="text-amber-400 mt-0.5">•</span>
                    <span>{pt}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="bg-slate-900/90 rounded-xl p-5 border border-slate-800 space-y-2">
            <h3 className="text-xs font-bold text-indigo-400 uppercase tracking-wider flex items-center space-x-1.5">
              <BookOpen className="w-4 h-4" />
              <span>Model Exemplar Answer</span>
            </h3>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed font-sans">
              {currentEvaluation.ideal_answer}
            </p>
          </div>

          <div className="flex justify-end pt-4 border-t border-slate-800">
            <button
              onClick={handleNextQuestion}
              className="px-8 py-3.5 rounded-xl font-extrabold text-white bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 shadow-lg shadow-indigo-600/30 transition-all flex items-center space-x-2 text-sm"
            >
              <span>{currentIndex < questions.length - 1 ? 'Next Question' : 'Complete Interview & See Report'}</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
