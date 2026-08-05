import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { api } from '../lib/api';
import type { InterviewConfig } from '../types';
import { Sparkles, Target, Play, Loader2, ShieldAlert } from 'lucide-react';

export const InterviewSetupPage: React.FC = () => {
  const { profile } = useAuth();
  const navigate = useNavigate();

  const [targetRole, setTargetRole] = useState(profile?.target_role || 'Full Stack Engineer');
  const [difficulty, setDifficulty] = useState<'Easy' | 'Medium' | 'Hard'>('Medium');
  const [focusArea, setFocusArea] = useState<
    'Coding & Problem Solving' | 'System Design' | 'Frontend Architecture' | 'Behavioral' | 'Database & SQL'
  >('Coding & Problem Solving');
  const [totalQuestions, setTotalQuestions] = useState<number>(5);

  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleStartInterview = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsGenerating(true);
    setError(null);

    const config: InterviewConfig = {
      targetRole,
      difficulty,
      focusArea,
      totalQuestions,
    };

    try {
      const data = await api.startInterview(config);
      navigate(`/interview/active`, {
        state: {
          sessionId: data.sessionId,
          questions: data.questions,
          targetRole: data.targetRole,
          difficulty: data.difficulty,
          focusArea: data.focusArea,
        },
      });
    } catch (err: any) {
      console.error('Failed to start interview:', err);
      setError(err.message || 'Failed to generate interview questions. Please try again.');
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-10">
      <div className="text-center mb-10">
        <div className="inline-flex items-center space-x-2 px-3.5 py-1.5 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-300 text-xs font-semibold mb-3">
          <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
          <span>Gemini AI Question Generator</span>
        </div>
        <h1 className="text-3xl font-extrabold text-white">Configure Your Mock Interview</h1>
        <p className="text-slate-400 text-sm mt-1 max-w-xl mx-auto">
          Customize the interview topic, target position, difficulty level, and number of questions.
        </p>
      </div>

      <div className="glass-panel rounded-2xl p-6 sm:p-10 border border-slate-800 shadow-2xl relative">
        {error && (
          <div className="mb-6 p-4 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-300 text-sm flex items-start space-x-3">
            <ShieldAlert className="w-5 h-5 flex-shrink-0 text-rose-400 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleStartInterview} className="space-y-8">
          <div>
            <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-2">
              Target Engineering Role
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {[
                'Frontend Engineer',
                'Backend Engineer',
                'Full Stack Engineer',
                'System Design Specialist',
                'Data & SQL Engineer',
              ].map((role) => (
                <button
                  key={role}
                  type="button"
                  onClick={() => setTargetRole(role)}
                  className={`p-4 rounded-xl border text-left font-semibold text-sm transition-all ${
                    targetRole === role
                      ? 'bg-indigo-600/20 border-indigo-500 text-white shadow-lg shadow-indigo-500/10'
                      : 'bg-slate-900/80 border-slate-800 text-slate-400 hover:border-slate-700 hover:text-slate-200'
                  }`}
                >
                  <Target className="w-4 h-4 mb-2 text-indigo-400" />
                  <span>{role}</span>
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-2">
              Focus Topic & Specialization
            </label>
            <div className="flex flex-wrap gap-2">
              {[
                'Coding & Problem Solving',
                'System Design',
                'Frontend Architecture',
                'Behavioral',
                'Database & SQL',
              ].map((area) => (
                <button
                  key={area}
                  type="button"
                  onClick={() => setFocusArea(area as any)}
                  className={`px-4 py-2.5 rounded-xl border text-xs font-semibold transition-all ${
                    focusArea === area
                      ? 'bg-purple-600/20 border-purple-500 text-purple-200 shadow-md shadow-purple-500/10'
                      : 'bg-slate-900/80 border-slate-800 text-slate-400 hover:border-slate-700 hover:text-slate-200'
                  }`}
                >
                  {area}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-2">
              Difficulty Level
            </label>
            <div className="grid grid-cols-3 gap-3">
              {(['Easy', 'Medium', 'Hard'] as const).map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => setDifficulty(lvl)}
                  className={`py-3 rounded-xl border text-center font-bold text-xs uppercase tracking-wider transition-all ${
                    difficulty === lvl
                      ? lvl === 'Easy'
                        ? 'bg-emerald-500/20 border-emerald-500 text-emerald-300'
                        : lvl === 'Medium'
                        ? 'bg-amber-500/20 border-amber-500 text-amber-300'
                        : 'bg-rose-500/20 border-rose-500 text-rose-300'
                      : 'bg-slate-900/80 border-slate-800 text-slate-400 hover:border-slate-700'
                  }`}
                >
                  {lvl}
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="flex justify-between items-center mb-2">
              <label className="text-xs font-bold text-slate-300 uppercase tracking-wider">
                Number of Questions
              </label>
              <span className="text-sm font-extrabold text-indigo-400">{totalQuestions} Questions</span>
            </div>
            <div className="flex items-center space-x-3">
              {[3, 5, 10].map((num) => (
                <button
                  key={num}
                  type="button"
                  onClick={() => setTotalQuestions(num)}
                  className={`flex-1 py-2.5 rounded-xl border font-bold text-sm transition-all ${
                    totalQuestions === num
                      ? 'bg-slate-800 border-indigo-500 text-white'
                      : 'bg-slate-900/80 border-slate-800 text-slate-400 hover:border-slate-700'
                  }`}
                >
                  {num} Questions ({num * 5} mins)
                </button>
              ))}
            </div>
          </div>

          <button
            type="submit"
            disabled={isGenerating}
            className="w-full py-4 px-6 rounded-xl font-extrabold text-white bg-gradient-to-r from-indigo-600 via-indigo-500 to-purple-600 hover:from-indigo-500 hover:to-purple-500 shadow-xl shadow-indigo-600/30 transition-all flex items-center justify-center space-x-3 text-base disabled:opacity-50"
          >
            {isGenerating ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin text-white" />
                <span>Generating Questions with Gemini API...</span>
              </>
            ) : (
              <>
                <Play className="w-5 h-5 fill-white" />
                <span>Begin Real-Time Mock Interview</span>
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
};
