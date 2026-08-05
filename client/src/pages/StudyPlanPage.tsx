import React, { useState } from 'react';
import { useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { api } from '../lib/api';
import type { StudyPlan, DailyStudyTask } from '../types';
import {
  Sparkles,
  CheckCircle2,
  Clock,
  Target,
  RotateCcw,
  Loader2,
  ChevronRight,
} from 'lucide-react';

export const StudyPlanPage: React.FC = () => {
  const { profile } = useAuth();
  const location = useLocation();

  const state = location.state as { studyPlan?: StudyPlan };
  const targetRole = profile?.target_role || 'Full Stack Engineer';

  const defaultSchedule: DailyStudyTask[] = [
    {
      day: 1,
      title: 'Core Fundamentals & Data Structure Refinement',
      focus_topics: ['Arrays, Hash Maps, Strings', 'Time & Space Complexity Analysis'],
      practice_task: 'Solve 3 LeetCode Medium array problems and analyze space complexity.',
      estimated_minutes: 60,
    },
    {
      day: 2,
      title: 'System Design & API Architecture',
      focus_topics: ['REST vs GraphQL vs WebSockets', 'Database Indexing & Query Optimization'],
      practice_task: 'Design a high-throughput URL shortening service schema and API endpoints.',
      estimated_minutes: 75,
    },
    {
      day: 3,
      title: 'Frontend State Management & Render Performance',
      focus_topics: ['React Component Lifecycle', 'Virtualization & Memoization'],
      practice_task: 'Refactor a large list component using windowing and useMemo hooks.',
      estimated_minutes: 60,
    },
    {
      day: 4,
      title: 'Backend Security & Authentication Deep-Dive',
      focus_topics: ['JWT Authentication', 'Row Level Security', 'Rate Limiting'],
      practice_task: 'Implement Zod schema validation and JWT middleware on mock routes.',
      estimated_minutes: 60,
    },
    {
      day: 5,
      title: 'Async Programming & Event Loop Mastery',
      focus_topics: ['Promises & Async/Await', 'Event Loop & Task Queues'],
      practice_task: 'Trace execution order of complex nested promise microtasks.',
      estimated_minutes: 45,
    },
    {
      day: 6,
      title: 'Mock Interview Simulation & Answer Polishing',
      focus_topics: ['STAR Method for Technical Questions', 'Communicating Trade-offs'],
      practice_task: 'Complete a 5-question timed CareerPilot AI mock interview session.',
      estimated_minutes: 90,
    },
    {
      day: 7,
      title: 'Final Review & Behavioral Communication',
      focus_topics: ['Project Storytelling', 'Conflict Resolution & Team Collaboration'],
      practice_task: 'Prepare 3 STAR stories detailing your biggest architectural challenges.',
      estimated_minutes: 60,
    },
  ];

  const initialPlan: StudyPlan = state?.studyPlan || {
    id: 'plan-' + Date.now(),
    user_id: profile?.id || 'demo-user',
    target_role: targetRole,
    overview: `Personalized 7-day intensive interview preparation roadmap generated for ${targetRole} candidates.`,
    weakness_areas: ['Database Lock Contention', 'DOM Virtualization', 'Rate Limiting Middleware'],
    daily_schedule: defaultSchedule,
    created_at: new Date().toISOString(),
  };

  const [plan, setPlan] = useState<StudyPlan>(initialPlan);
  const [selectedDay, setSelectedDay] = useState<number>(1);
  const [completedDays, setCompletedDays] = useState<Record<number, boolean>>({});
  const [isRegenerating, setIsRegenerating] = useState(false);

  const toggleDayCompletion = (dayNum: number) => {
    setCompletedDays((prev) => ({
      ...prev,
      [dayNum]: !prev[dayNum],
    }));
  };

  const handleRegenerate = async () => {
    setIsRegenerating(true);
    try {
      const data = await api.generateStudyPlan(targetRole, plan.weakness_areas);
      setPlan(data.studyPlan);
    } catch (e) {
      console.error('Failed to regenerate plan:', e);
    } finally {
      setIsRegenerating(false);
    }
  };

  const activeTask = plan.daily_schedule.find((d) => d.day === selectedDay) || plan.daily_schedule[0];
  const completedCount = Object.values(completedDays).filter(Boolean).length;
  const progressPercent = Math.round((completedCount / plan.daily_schedule.length) * 100);

  return (
    <div className="max-w-5xl mx-auto px-4 py-10 space-y-8">
      {/* Header Banner */}
      <div className="glass-panel rounded-3xl p-6 sm:p-10 border border-slate-800 bg-gradient-to-br from-purple-950/60 via-slate-950 to-slate-950 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-purple-500/10 border border-purple-500/20 text-purple-300 text-xs font-semibold mb-2">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Gemini AI Personal Study Plan</span>
            </div>
            <h1 className="text-3xl font-extrabold text-white">7-Day Technical Study Plan</h1>
            <p className="text-slate-400 text-sm mt-1">{plan.overview}</p>
          </div>

          <button
            onClick={handleRegenerate}
            disabled={isRegenerating}
            className="px-4 py-2.5 rounded-xl font-semibold text-slate-200 bg-slate-900 border border-slate-800 hover:bg-slate-800 hover:text-white text-xs transition-all flex items-center space-x-2 self-start sm:self-center"
          >
            {isRegenerating ? (
              <Loader2 className="w-4 h-4 animate-spin text-purple-400" />
            ) : (
              <RotateCcw className="w-4 h-4 text-purple-400" />
            )}
            <span>Regenerate Schedule</span>
          </button>
        </div>

        {/* Weakness Focus Pills */}
        <div>
          <span className="text-xs font-bold text-slate-400 uppercase block mb-2">Targeted Weakness Focus:</span>
          <div className="flex flex-wrap gap-2">
            {plan.weakness_areas.map((w, idx) => (
              <span
                key={idx}
                className="px-3 py-1 rounded-lg bg-amber-500/10 text-amber-300 border border-amber-500/20 text-xs font-semibold"
              >
                Focus: {w}
              </span>
            ))}
          </div>
        </div>

        {/* Plan Progress Bar */}
        <div className="space-y-2">
          <div className="flex justify-between text-xs font-bold">
            <span className="text-slate-300">Overall 7-Day Completion Progress</span>
            <span className="text-purple-400">{completedCount} of 7 Days Completed ({progressPercent}%)</span>
          </div>
          <div className="w-full h-3 bg-slate-900 rounded-full overflow-hidden border border-slate-800">
            <div
              className="h-full bg-gradient-to-r from-purple-500 to-indigo-500 rounded-full transition-all duration-500"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>
      </div>

      {/* Main Day Tabs and Task Card */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="space-y-3">
          <h2 className="text-xs font-bold text-slate-400 uppercase tracking-wider px-1">Daily Schedule</h2>
          {plan.daily_schedule.map((task) => {
            const isDone = Boolean(completedDays[task.day]);
            const isSelected = selectedDay === task.day;

            return (
              <button
                key={task.day}
                onClick={() => setSelectedDay(task.day)}
                className={`w-full p-4 rounded-2xl border text-left transition-all flex items-center justify-between ${
                  isSelected
                    ? 'bg-purple-600/20 border-purple-500 text-white shadow-lg shadow-purple-500/10'
                    : 'bg-slate-900/80 border-slate-800 text-slate-400 hover:border-slate-700 hover:text-slate-200'
                }`}
              >
                <div className="flex items-center space-x-3">
                  <div
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleDayCompletion(task.day);
                    }}
                    className={`w-6 h-6 rounded-full border flex items-center justify-center cursor-pointer transition-colors ${
                      isDone
                        ? 'bg-emerald-500 border-emerald-400 text-slate-950'
                        : 'border-slate-700 bg-slate-950 hover:border-indigo-400'
                    }`}
                  >
                    {isDone && <CheckCircle2 className="w-4 h-4 stroke-[3]" />}
                  </div>
                  <div>
                    <span className="text-xs font-bold uppercase block text-purple-400">Day {task.day}</span>
                    <span className="text-sm font-semibold line-clamp-1">{task.title}</span>
                  </div>
                </div>

                <ChevronRight className="w-4 h-4 text-slate-500" />
              </button>
            );
          })}
        </div>

        <div className="md:col-span-2">
          <div className="glass-panel rounded-2xl p-6 sm:p-8 border border-slate-800 space-y-6">
            <div className="flex items-center justify-between border-b border-slate-800 pb-4">
              <div>
                <span className="text-xs font-extrabold text-purple-400 uppercase tracking-wider block">
                  Day {activeTask.day} Task Breakdown
                </span>
                <h3 className="text-2xl font-bold text-white mt-1">{activeTask.title}</h3>
              </div>

              <button
                onClick={() => toggleDayCompletion(activeTask.day)}
                className={`px-4 py-2 rounded-xl text-xs font-bold border transition-all flex items-center space-x-1.5 ${
                  completedDays[activeTask.day]
                    ? 'bg-emerald-500/20 border-emerald-500 text-emerald-300'
                    : 'bg-slate-900 border-slate-800 text-slate-300 hover:border-slate-700'
                }`}
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>{completedDays[activeTask.day] ? 'Completed' : 'Mark as Done'}</span>
              </button>
            </div>

            <div className="flex items-center space-x-2 text-xs font-semibold text-slate-300 bg-slate-900 p-3 rounded-xl border border-slate-800">
              <Clock className="w-4 h-4 text-purple-400" />
              <span>Estimated Time: {activeTask.estimated_minutes} Minutes</span>
            </div>

            <div className="space-y-2">
              <span className="text-xs font-bold text-slate-400 uppercase block">Focus Topics to Master:</span>
              <div className="flex flex-wrap gap-2">
                {activeTask.focus_topics.map((topic, idx) => (
                  <span
                    key={idx}
                    className="px-3 py-1.5 rounded-xl bg-indigo-500/10 text-indigo-300 border border-indigo-500/20 text-xs font-semibold"
                  >
                    {topic}
                  </span>
                ))}
              </div>
            </div>

            <div className="bg-slate-900/90 rounded-2xl p-5 border border-slate-800 space-y-2">
              <span className="text-xs font-bold text-emerald-400 uppercase tracking-wider flex items-center space-x-1.5">
                <Target className="w-4 h-4" />
                <span>Practical Exercise Task</span>
              </span>
              <p className="text-sm text-slate-200 font-medium leading-relaxed">
                {activeTask.practice_task}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
