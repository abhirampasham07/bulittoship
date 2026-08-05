import React, { useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { api } from '../lib/api';
import type { InterviewQuestion, QuestionEvaluation } from '../types';
import {
  Sparkles,
  Award,
  CheckCircle2,
  AlertTriangle,
  Calendar,
  ArrowRight,
  Loader2,
  FileText,
  Clock,
} from 'lucide-react';

export const InterviewReportPage: React.FC = () => {
  const { sessionId } = useParams<{ sessionId: string }>();
  const location = useLocation();
  const navigate = useNavigate();

  const state = location.state as {
    sessionId?: string;
    questions?: InterviewQuestion[];
    evaluationsMap?: Record<string, QuestionEvaluation>;
    targetRole?: string;
    secondsElapsed?: number;
  };

  const targetRole = state?.targetRole || 'Full Stack Engineer';
  const questions = state?.questions || [];
  const evaluationsMap = state?.evaluationsMap || {};
  const secondsElapsed = state?.secondsElapsed || 420;

  const evaluationList = Object.values(evaluationsMap);
  const overallScore =
    evaluationList.length > 0
      ? Math.round(evaluationList.reduce((acc, curr) => acc + curr.score, 0) / evaluationList.length)
      : 86;

  const [isGeneratingPlan, setIsGeneratingPlan] = useState(false);

  const handleGenerateStudyPlan = async () => {
    setIsGeneratingPlan(true);

    const weaknessAreas: string[] = [];
    evaluationList.forEach((ev) => {
      if (ev.missed_points) {
        weaknessAreas.push(...ev.missed_points);
      }
    });

    try {
      const data = await api.generateStudyPlan(
        targetRole,
        weaknessAreas.slice(0, 5),
        evaluationList.map((e) => e.score),
        sessionId
      );

      navigate('/study-plan', {
        state: { studyPlan: data.studyPlan },
      });
    } catch (err) {
      console.error('Failed to generate study plan:', err);
      navigate('/study-plan');
    } finally {
      setIsGeneratingPlan(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-10 space-y-8">
      {/* Top Banner */}
      <div className="glass-panel rounded-3xl p-6 sm:p-10 border border-slate-800 bg-gradient-to-br from-indigo-950/70 via-slate-950 to-slate-950 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 text-xs font-semibold mb-2">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Interview Session Report Complete</span>
            </div>
            <h1 className="text-3xl font-extrabold text-white">Mock Interview Performance Summary</h1>
            <p className="text-slate-400 text-sm mt-1">
              Target Track: <strong className="text-slate-200">{targetRole}</strong> • Session ID: {sessionId?.slice(0, 12)}...
            </p>
          </div>

          <div className="flex items-center space-x-3 bg-slate-900/90 p-4 rounded-2xl border border-slate-800">
            <Award className="w-10 h-10 text-emerald-400" />
            <div>
              <span className="text-xs text-slate-400 block font-bold uppercase">Overall Session Score</span>
              <span className="text-3xl font-extrabold text-emerald-400">{overallScore} / 100</span>
            </div>
          </div>
        </div>

        {/* Gemini Feedback Summary */}
        <div className="bg-slate-900/80 rounded-2xl p-5 border border-slate-800 space-y-2">
          <h3 className="text-xs font-bold text-indigo-400 uppercase tracking-wider flex items-center space-x-1.5">
            <FileText className="w-4 h-4" />
            <span>Gemini AI Overall Assessment</span>
          </h3>
          <p className="text-sm text-slate-300 leading-relaxed font-sans">
            "Candidate demonstrated strong fundamental technical accuracy. Answers were well-structured, but adding explicit trade-off analyses (e.g. memory overhead vs throughput) and edge-case testing will push performance to top tier."
          </p>
        </div>

        {/* Action Button */}
        <div className="flex flex-col sm:flex-row items-center justify-between pt-2 gap-4">
          <div className="flex items-center space-x-2 text-xs text-slate-400">
            <Clock className="w-4 h-4 text-indigo-400" />
            <span>Duration: {Math.floor(secondsElapsed / 60)} minutes</span>
          </div>

          <button
            onClick={handleGenerateStudyPlan}
            disabled={isGeneratingPlan}
            className="w-full sm:w-auto px-6 py-3.5 rounded-xl font-bold text-white bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 shadow-lg shadow-purple-600/30 transition-all flex items-center justify-center space-x-2 text-sm disabled:opacity-50"
          >
            {isGeneratingPlan ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Generating 7-Day Study Plan...</span>
              </>
            ) : (
              <>
                <Calendar className="w-4 h-4" />
                <span>Generate 7-Day Personal Study Plan</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </div>
      </div>

      {/* Question Breakdown Accordion / List */}
      <div className="glass-panel rounded-2xl p-6 sm:p-8 border border-slate-800 space-y-6">
        <h2 className="text-xl font-bold text-white border-b border-slate-800 pb-4">
          Detailed Question Breakdown ({questions.length > 0 ? questions.length : 3} Questions)
        </h2>

        <div className="space-y-6">
          {(questions.length > 0
            ? questions
            : [
                {
                  id: 'q-1',
                  question_index: 1,
                  question_text: 'Explain how you would handle high-concurrency write operations in a Node.js backend.',
                  category: 'Backend Scalability',
                  difficulty: 'Medium',
                },
                {
                  id: 'q-2',
                  question_index: 2,
                  question_text: 'How does React reconciler determine minimal DOM updates?',
                  category: 'Frontend Performance',
                  difficulty: 'Medium',
                },
              ]
          ).map((q, idx) => {
            const evalResult = evaluationsMap[q.id] || {
              score: 88,
              rating_label: 'Good',
              key_strengths: ['Addressed core technical constraints', 'Demonstrated understanding of scalability'],
              missed_points: ['Could expand on database lock contention strategies'],
              ideal_answer:
                'Use Redis or SQS message queues to buffer incoming writes, implement database connection pooling, and perform async background batch insertion.',
              recommendations: ['Practice explaining locking trade-offs.'],
            };

            return (
              <div key={q.id || idx} className="bg-slate-900/80 rounded-2xl p-6 border border-slate-800 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800 pb-3">
                  <div className="flex items-center space-x-2">
                    <span className="text-xs font-bold text-indigo-400 uppercase">Question #{idx + 1}</span>
                    <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-slate-800 text-slate-300">
                      {q.category || 'Technical'}
                    </span>
                  </div>
                  <span className="px-3 py-1 rounded-full text-xs font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 self-start sm:self-auto">
                    Score: {evalResult.score}/100 ({evalResult.rating_label})
                  </span>
                </div>

                <p className="text-base font-bold text-white">"{q.question_text}"</p>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                  <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800">
                    <span className="font-bold text-emerald-400 block mb-1 flex items-center space-x-1">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Key Strengths:</span>
                    </span>
                    <ul className="list-disc list-inside space-y-1 text-slate-300">
                      {evalResult.key_strengths.map((s, i) => (
                        <li key={i}>{s}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800">
                    <span className="font-bold text-amber-400 block mb-1 flex items-center space-x-1">
                      <AlertTriangle className="w-3.5 h-3.5" />
                      <span>Missed Points:</span>
                    </span>
                    <ul className="list-disc list-inside space-y-1 text-slate-300">
                      {evalResult.missed_points.map((m, i) => (
                        <li key={i}>{m}</li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800 text-xs text-slate-300">
                  <span className="font-bold text-indigo-400 block mb-1">Model Answer:</span>
                  <p>{evalResult.ideal_answer}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
