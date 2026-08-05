import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import type { InterviewSession } from '../types';
import { History, Search, Filter, Calendar, ArrowRight } from 'lucide-react';

export const HistoryPage: React.FC = () => {
  const { user, profile } = useAuth();
  const [sessions, setSessions] = useState<InterviewSession[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterDifficulty, setFilterDifficulty] = useState<string>('All');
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
      summary_feedback: 'Demonstrated strong understanding of DOM virtualization and state synchronization.',
      created_at: new Date(Date.now() - 86400000 * 2).toISOString(),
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
      summary_feedback: 'Good architecture overview. Recommending deeper study on distributed transactions.',
      created_at: new Date(Date.now() - 86400000 * 5).toISOString(),
    },
    {
      id: 'demo-session-103',
      user_id: user?.id || 'demo-user',
      target_role: 'Frontend Engineer',
      difficulty: 'Easy',
      focus_area: 'Frontend Architecture',
      total_questions: 5,
      status: 'completed',
      overall_score: 94,
      summary_feedback: 'Excellence in CSS layout, accessibility, and React memoization concepts.',
      created_at: new Date(Date.now() - 86400000 * 9).toISOString(),
    },
  ];

  useEffect(() => {
    async function fetchHistory() {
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
        console.error('Error fetching interview history:', err);
        setSessions(demoSessions);
      } finally {
        setLoading(false);
      }
    }

    fetchHistory();
  }, [user]);

  const filteredSessions = sessions.filter((s) => {
    const matchesSearch =
      s.target_role.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.focus_area.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesDifficulty = filterDifficulty === 'All' || s.difficulty === filterDifficulty;
    return matchesSearch && matchesDifficulty;
  });

  return (
    <div className="max-w-6xl mx-auto px-4 py-10 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2 text-indigo-400 text-xs font-bold uppercase tracking-wider mb-1">
            <History className="w-4 h-4" />
            <span>Interview Records Archive</span>
          </div>
          <h1 className="text-3xl font-extrabold text-white">Mock Interview History</h1>
          <p className="text-slate-400 text-sm mt-0.5">Review past session evaluations and track progress over time.</p>
        </div>

        <Link
          to="/interview/setup"
          className="px-5 py-2.5 rounded-xl font-bold text-white bg-indigo-600 hover:bg-indigo-500 shadow-lg shadow-indigo-600/20 text-sm self-start sm:self-auto"
        >
          + New Mock Session
        </Link>
      </div>

      {/* Filter and Search Bar */}
      <div className="glass-panel rounded-2xl p-4 border border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search role or topic..."
            className="w-full pl-10 pr-4 py-2 rounded-xl glass-input text-white text-xs placeholder-slate-500"
          />
        </div>

        <div className="flex items-center space-x-2 w-full sm:w-auto">
          <Filter className="w-4 h-4 text-slate-400" />
          <span className="text-xs text-slate-400 font-semibold">Difficulty:</span>
          {['All', 'Easy', 'Medium', 'Hard'].map((lvl) => (
            <button
              key={lvl}
              onClick={() => setFilterDifficulty(lvl)}
              className={`px-3 py-1 rounded-lg text-xs font-bold transition-all ${
                filterDifficulty === lvl
                  ? 'bg-indigo-600/30 text-indigo-300 border border-indigo-500/40'
                  : 'bg-slate-900 text-slate-400 border border-slate-800 hover:text-white'
              }`}
            >
              {lvl}
            </button>
          ))}
        </div>
      </div>

      {/* History Table / List */}
      <div className="glass-panel rounded-2xl p-6 border border-slate-800 space-y-4">
        {loading ? (
          <div className="py-12 text-center text-slate-400 text-sm">Loading past interview records...</div>
        ) : filteredSessions.length === 0 ? (
          <div className="py-12 text-center text-slate-400 text-sm">No interview records match your filter.</div>
        ) : (
          <div className="space-y-4">
            {filteredSessions.map((session) => (
              <div
                key={session.id}
                className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800 hover:border-slate-700 transition-all flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                <div className="space-y-2">
                  <div className="flex items-center space-x-2">
                    <span className="font-bold text-white text-base">{session.target_role}</span>
                    <span className="px-2.5 py-0.5 rounded text-xs font-semibold bg-slate-800 text-slate-300 border border-slate-700">
                      {session.difficulty}
                    </span>
                    <span className="px-2.5 py-0.5 rounded text-xs font-semibold bg-indigo-500/10 text-indigo-300 border border-indigo-500/20">
                      {session.focus_area}
                    </span>
                  </div>

                  <p className="text-xs text-slate-300 line-clamp-1">{session.summary_feedback}</p>

                  <div className="flex items-center space-x-4 text-xs text-slate-500 font-medium">
                    <div className="flex items-center space-x-1">
                      <Calendar className="w-3.5 h-3.5" />
                      <span>{new Date(session.created_at).toLocaleDateString()}</span>
                    </div>
                    <span>• {session.total_questions} Questions</span>
                  </div>
                </div>

                <div className="flex items-center space-x-4 self-end md:self-center">
                  <div className="text-right">
                    <div className="text-xs text-slate-400">Score</div>
                    <div className="text-xl font-extrabold text-emerald-400">{session.overall_score || 85}/100</div>
                  </div>

                  <Link
                    to={`/interview/report/${session.id}`}
                    className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold border border-slate-700 transition-colors flex items-center space-x-1"
                  >
                    <span>Report</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
