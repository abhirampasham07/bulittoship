import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import type { InterviewSession } from '../types';
import {
  Sparkles,
  Bot,
  Play,
  Calendar,
  BarChart2,
  Clock,
  ArrowRight,
  TrendingUp,
  ShieldCheck,
  FileText,
  Zap,
} from 'lucide-react';

export const DashboardPage: React.FC = () => {
  const { profile, user } = useAuth();
  const [sessions, setSessions] = useState<InterviewSession[]>([]);
  const [loading, setLoading] = useState(true);

  const demoSessions: InterviewSession[] = [
    {
      id: 'demo-session-101',
      user_id: user?.id || 'demo-user',
      target_role: profile?.target_role || 'Full Stack Engineer',
      difficulty: 'Medium',
      focus_area: 'Coding & Problem Solving',
      total_questions: 5,
      status: 'completed',
      overall_score: 88,
      summary_feedback: 'Demonstrated strong understanding of DOM virtualization and state synchronization. Focus on articulating query indexing trade-offs.',
      created_at: new Date(Date.now() - 86400000 * 2).toISOString(),
      completed_at: new Date(Date.now() - 86400000 * 2).toISOString(),
    },
    {
      id: 'demo-session-102',
      user_id: user?.id || 'demo-user',
      target_role: profile?.target_role || 'Full Stack Engineer',
      difficulty: 'Hard',
      focus_area: 'System Design',
      total_questions: 3,
      status: 'completed',
      overall_score: 78,
      summary_feedback: 'Good architecture overview. Recommending deeper study on distributed transactions and rate limiting middleware.',
      created_at: new Date(Date.now() - 86400000 * 5).toISOString(),
      completed_at: new Date(Date.now() - 86400000 * 5).toISOString(),
    },
  ];

  useEffect(() => {
    async function loadSessions() {
      if (!isSupabaseConfigured || !user) {
        setSessions(demoSessions);
        setLoading(false);
        return;
      }

      try {
        const { data, error } = await supabase
          .from('interview_sessions')
          .select('*')
          .order('created_at', { ascending: false });

        if (!error && data && data.length > 0) {
          setSessions(data as InterviewSession[]);
        } else {
          setSessions(demoSessions);
        }
      } catch (err) {
        console.error('Error fetching mock sessions:', err);
        setSessions(demoSessions);
      } finally {
        setLoading(false);
      }
    }

    loadSessions();
  }, [user]);

  const completedSessions = sessions.filter((s) => s.status === 'completed');
  const avgScore =
    completedSessions.length > 0
      ? Math.round(completedSessions.reduce((acc, curr) => acc + (curr.overall_score || 0), 0) / completedSessions.length)
      : 84;

  const readinessPercentage = Math.min(98, Math.max(60, avgScore + 4));

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2 text-indigo-400 text-xs font-bold uppercase tracking-wider mb-1">
            <Sparkles className="w-4 h-4" />
            <span>Candidate Readiness Hub</span>
          </div>
          <h1 className="text-3xl font-extrabold text-white">
            Welcome back, {profile?.full_name || 'Student'} 👋
          </h1>
          <p className="text-slate-400 text-sm mt-0.5">
            Track your interview performance, start real-time mock sessions, and access your 7-day study plan.
          </p>
        </div>

        <div className="flex items-center space-x-3">
          <Link
            to="/study-plan"
            className="px-4 py-2.5 rounded-xl font-semibold text-slate-200 bg-slate-900 border border-slate-800 hover:bg-slate-800 hover:text-white text-sm transition-all flex items-center space-x-2"
          >
            <Calendar className="w-4 h-4 text-purple-400" />
            <span>Study Plan</span>
          </Link>

          <Link
            to="/interview/setup"
            className="px-5 py-2.5 rounded-xl font-bold text-white bg-gradient-to-r from-indigo-600 to-indigo-500 hover:from-indigo-500 hover:to-indigo-400 shadow-lg shadow-indigo-600/30 transition-all flex items-center space-x-2 text-sm"
          >
            <Play className="w-4 h-4 fill-white" />
            <span>Start Mock Interview</span>
          </Link>
        </div>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="md:col-span-2 glass-panel rounded-2xl p-6 border border-slate-800 relative overflow-hidden">
          <div className="flex items-start justify-between">
            <div>
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Overall Interview Readiness</span>
              <div className="text-4xl font-extrabold text-white mt-2 flex items-baseline space-x-2">
                <span>{readinessPercentage}%</span>
                <span className="text-xs font-semibold text-emerald-400 flex items-center">
                  <TrendingUp className="w-3.5 h-3.5 mr-1" /> Ready for Loops
                </span>
              </div>
            </div>
            <div className="w-12 h-12 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400">
              <ShieldCheck className="w-6 h-6" />
            </div>
          </div>

          <div className="mt-6 space-y-2">
            <div className="w-full h-3 bg-slate-900 rounded-full overflow-hidden border border-slate-800">
              <div
                className="h-full bg-gradient-to-r from-indigo-500 via-purple-500 to-emerald-400 rounded-full transition-all duration-1000"
                style={{ width: `${readinessPercentage}%` }}
              />
            </div>
            <div className="flex justify-between text-xs text-slate-400">
              <span>Target Role: <strong className="text-slate-200">{profile?.target_role || 'Full Stack Engineer'}</strong></span>
              <span>Based on {completedSessions.length} Mock Sessions</span>
            </div>
          </div>
        </div>

        <div className="glass-panel rounded-2xl p-6 border border-slate-800">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Mock Sessions</span>
            <div className="w-10 h-10 rounded-lg bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-purple-400">
              <Bot className="w-5 h-5" />
            </div>
          </div>
          <div className="text-3xl font-extrabold text-white mt-3">{completedSessions.length}</div>
          <p className="text-xs text-slate-400 mt-1">Completed technical sessions</p>
        </div>

        <div className="glass-panel rounded-2xl p-6 border border-slate-800">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Average Score</span>
            <div className="w-10 h-10 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
              <BarChart2 className="w-5 h-5" />
            </div>
          </div>
          <div className="text-3xl font-extrabold text-emerald-400 mt-3">{avgScore} / 100</div>
          <p className="text-xs text-slate-400 mt-1">Evaluated by Gemini AI</p>
        </div>
      </div>

      {/* Main Grid Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <div className="glass-panel rounded-2xl p-6 border border-slate-800">
            <div className="flex items-center justify-between border-b border-slate-800 pb-4 mb-6">
              <div className="flex items-center space-x-2">
                <FileText className="w-5 h-5 text-indigo-400" />
                <h2 className="text-lg font-bold text-white">Recent Mock Interviews</h2>
              </div>
              <Link to="/history" className="text-xs font-bold text-indigo-400 hover:text-indigo-300 flex items-center space-x-1">
                <span>View All History</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {loading ? (
              <div className="py-8 text-center text-slate-400 text-sm">Loading interview records...</div>
            ) : sessions.length === 0 ? (
              <div className="py-12 text-center space-y-3">
                <Bot className="w-10 h-10 text-slate-600 mx-auto" />
                <p className="text-slate-300 font-medium text-sm">No interview sessions recorded yet.</p>
                <Link
                  to="/interview/setup"
                  className="inline-flex items-center space-x-2 text-xs font-bold text-indigo-400 bg-indigo-500/10 px-4 py-2 rounded-lg border border-indigo-500/20 hover:bg-indigo-500/20"
                >
                  <Play className="w-3.5 h-3.5" />
                  <span>Start Your First Interview</span>
                </Link>
              </div>
            ) : (
              <div className="space-y-4">
                {sessions.slice(0, 4).map((session) => (
                  <div
                    key={session.id}
                    className="p-4 rounded-xl bg-slate-900/80 border border-slate-800 hover:border-slate-700 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center space-x-2">
                        <span className="font-bold text-white text-sm">{session.target_role}</span>
                        <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-slate-800 text-slate-300 border border-slate-700">
                          {session.difficulty}
                        </span>
                        <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-indigo-500/10 text-indigo-300 border border-indigo-500/20">
                          {session.focus_area}
                        </span>
                      </div>
                      <p className="text-xs text-slate-400 line-clamp-1">
                        {session.summary_feedback || 'Completed Gemini evaluation session'}
                      </p>
                      <div className="text-[11px] text-slate-500 flex items-center space-x-2">
                        <Clock className="w-3 h-3" />
                        <span>{new Date(session.created_at).toLocaleDateString()}</span>
                      </div>
                    </div>

                    <div className="flex items-center space-x-3 self-end sm:self-center">
                      <div className="text-right">
                        <div className="text-xs text-slate-400">Score</div>
                        <div className="text-lg font-extrabold text-emerald-400">
                          {session.overall_score || 85}/100
                        </div>
                      </div>

                      <Link
                        to={`/interview/report/${session.id}`}
                        className="px-3.5 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700 transition-colors"
                      >
                        View Report
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="space-y-6">
          <div className="glass-panel rounded-2xl p-6 border border-slate-800 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Candidate Profile</span>
              <Link to="/onboarding" className="text-xs text-indigo-400 hover:text-indigo-300 font-semibold">
                Edit Profile
              </Link>
            </div>

            <div className="space-y-3 text-sm">
              <div>
                <span className="text-xs text-slate-400 block">Name:</span>
                <span className="font-bold text-white">{profile?.full_name || 'Alex Johnson'}</span>
              </div>

              <div>
                <span className="text-xs text-slate-400 block">Target Role:</span>
                <span className="font-bold text-indigo-300">{profile?.target_role || 'Full Stack Engineer'}</span>
              </div>

              <div>
                <span className="text-xs text-slate-400 block mb-1">Key Skills:</span>
                <div className="flex flex-wrap gap-1.5">
                  {(profile?.skills || ['React', 'TypeScript', 'Node.js', 'SQL']).map((skill) => (
                    <span
                      key={skill}
                      className="px-2 py-0.5 rounded text-[11px] font-semibold bg-indigo-500/10 text-indigo-300 border border-indigo-500/20"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="glass-panel rounded-2xl p-6 border border-indigo-500/30 bg-gradient-to-br from-indigo-950/40 to-slate-950 space-y-4">
            <div className="flex items-center space-x-2 text-indigo-400 font-bold text-sm">
              <Zap className="w-4 h-4 text-amber-400" />
              <span>Generate AI 7-Day Study Plan</span>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              Gemini will analyze your recent mock scores and generate a tailored daily preparation schedule.
            </p>
            <Link
              to="/study-plan"
              className="w-full py-3 rounded-xl font-bold text-white bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 transition-all flex items-center justify-center space-x-2 text-xs shadow-md shadow-purple-600/20"
            >
              <Calendar className="w-4 h-4" />
              <span>Create 7-Day Study Schedule</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
