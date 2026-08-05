import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  Sparkles,
  Bot,
  Brain,
  Target,
  BarChart3,
  Calendar,
  CheckCircle2,
  ArrowRight,
  ShieldCheck,
  Zap,
} from 'lucide-react';

export const LandingPage: React.FC = () => {
  const { user, setDemoUser } = useAuth();
  const navigate = useNavigate();

  const handleQuickDemo = () => {
    setDemoUser();
    navigate('/dashboard');
  };

  return (
    <div className="relative overflow-hidden pt-8 pb-20">
      <div className="glow-primary w-[500px] h-[500px] bg-indigo-600 top-10 left-1/2 -translate-x-1/2 -z-10" />
      <div className="glow-primary w-[400px] h-[400px] bg-purple-600 top-60 right-10 -z-10" />

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center pt-12 pb-16">
        <div className="inline-flex items-center space-x-2 px-3.5 py-1.5 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-300 text-xs font-semibold mb-8">
          <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
          <span>Powered by Gemini API & Real-Time AI Feedback</span>
        </div>

        <h1 className="text-4xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight text-white max-w-4xl mx-auto leading-[1.15]">
          Ace Your Technical Interviews with{' '}
          <span className="bg-gradient-to-r from-indigo-400 via-purple-300 to-indigo-200 bg-clip-text text-transparent">
            Real-Time AI Coaching
          </span>
        </h1>

        <p className="mt-6 text-lg sm:text-xl text-slate-400 max-w-2xl mx-auto font-normal leading-relaxed">
          Practice mock interviews tailored for software engineers. Receive instant evaluation on technical accuracy, missed key points, and exemplar answers, followed by a personalized 7-day study plan.
        </p>

        <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
          {user ? (
            <Link
              to="/dashboard"
              className="w-full sm:w-auto px-8 py-4 rounded-xl font-bold text-white bg-gradient-to-r from-indigo-600 to-indigo-500 hover:from-indigo-500 hover:to-indigo-400 shadow-lg shadow-indigo-600/30 transition-all flex items-center justify-center space-x-2 text-base"
            >
              <span>Go to My Dashboard</span>
              <ArrowRight className="w-5 h-5" />
            </Link>
          ) : (
            <>
              <Link
                to="/register"
                className="w-full sm:w-auto px-8 py-4 rounded-xl font-bold text-white bg-gradient-to-r from-indigo-600 to-indigo-500 hover:from-indigo-500 hover:to-indigo-400 shadow-lg shadow-indigo-600/30 transition-all flex items-center justify-center space-x-2 text-base"
              >
                <span>Start Free Mock Interview</span>
                <ArrowRight className="w-5 h-5" />
              </Link>

              <button
                onClick={handleQuickDemo}
                className="w-full sm:w-auto px-8 py-4 rounded-xl font-semibold text-slate-200 bg-slate-900/90 hover:bg-slate-800 border border-slate-700/80 transition-all flex items-center justify-center space-x-2 text-base"
              >
                <Zap className="w-5 h-5 text-amber-400" />
                <span>Instant Demo Mode</span>
              </button>
            </>
          )}
        </div>

        <div className="mt-12 flex flex-wrap items-center justify-center gap-6 text-sm text-slate-400">
          <div className="flex items-center space-x-2">
            <CheckCircle2 className="w-4 h-4 text-indigo-400" />
            <span>Zero API Key Setup Required for Demo</span>
          </div>
          <div className="flex items-center space-x-2">
            <CheckCircle2 className="w-4 h-4 text-indigo-400" />
            <span>Gemini 2.5 Structured JSON Evaluation</span>
          </div>
          <div className="flex items-center space-x-2">
            <CheckCircle2 className="w-4 h-4 text-indigo-400" />
            <span>Supabase RLS & Realtime Protection</span>
          </div>
        </div>
      </section>

      <section className="max-w-5xl mx-auto px-4 sm:px-6 mb-24">
        <div className="glass-panel rounded-2xl p-6 sm:p-8 border border-slate-800 shadow-2xl relative">
          <div className="flex items-center justify-between border-b border-slate-800/80 pb-4 mb-6">
            <div className="flex items-center space-x-3">
              <div className="w-3 h-3 rounded-full bg-rose-500/80" />
              <div className="w-3 h-3 rounded-full bg-amber-500/80" />
              <div className="w-3 h-3 rounded-full bg-emerald-500/80" />
              <span className="text-xs font-mono text-slate-400 ml-2">careerpilot-ai // live-interview-preview</span>
            </div>
            <span className="px-2.5 py-0.5 rounded text-xs font-semibold bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
              Frontend Engineer Mock
            </span>
          </div>

          <div className="space-y-6">
            <div className="bg-slate-900/90 rounded-xl p-5 border border-slate-800">
              <div className="flex items-center space-x-2 text-indigo-400 text-xs font-bold uppercase tracking-wider mb-2">
                <Brain className="w-4 h-4" />
                <span>Question #1 — Performance & State</span>
              </div>
              <p className="text-slate-200 text-base sm:text-lg font-medium">
                "How do you optimize rendering performance in React when rendering long lists of 10,000+ dynamic items?"
              </p>
            </div>

            <div className="bg-slate-950 rounded-xl p-5 border border-slate-800/80 font-mono text-sm text-slate-300">
              <div className="text-xs text-slate-400 mb-2 font-sans font-semibold">CANDIDATE SUBMISSION:</div>
              <p>
                "I would use DOM virtualization with react-window or react-virtualized to only render elements currently visible in the viewport. I'd also implement search input debouncing and wrap item components in React.memo."
              </p>
            </div>

            <div className="bg-gradient-to-br from-indigo-950/60 to-purple-950/40 rounded-xl p-5 border border-indigo-500/30">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center space-x-2 text-emerald-400 text-sm font-bold">
                  <Sparkles className="w-4 h-4" />
                  <span>Gemini AI Evaluation Result</span>
                </div>
                <span className="px-3 py-1 rounded-full text-xs font-extrabold bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
                  Score: 92/100 (Excellent)
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs text-slate-300">
                <div className="bg-slate-900/80 rounded-lg p-3 border border-slate-800">
                  <span className="font-bold text-emerald-400 block mb-1">Key Strengths:</span>
                  <ul className="list-disc list-inside space-y-1 text-slate-300">
                    <li>Identified DOM virtualization strategy</li>
                    <li>Mentioned React.memo for re-render prevention</li>
                  </ul>
                </div>
                <div className="bg-slate-900/80 rounded-lg p-3 border border-slate-800">
                  <span className="font-bold text-amber-400 block mb-1">Pro Tip for 100%:</span>
                  <p className="text-slate-300">Mention key prop stability with unique IDs instead of array indices.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 border-t border-slate-800/80">
        <div className="text-center mb-16">
          <h2 className="text-3xl sm:text-4xl font-extrabold text-white">
            Complete Toolkit for Technical Interview Success
          </h2>
          <p className="mt-3 text-slate-400 text-base sm:text-lg max-w-2xl mx-auto">
            From instant AI question generation to personalized 7-day study plans, CareerPilot covers every step of your preparation.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="glass-panel glass-panel-hover rounded-2xl p-6">
            <div className="w-12 h-12 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 mb-5">
              <Bot className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold text-white mb-2">Gemini AI Questions</h3>
            <p className="text-slate-400 text-sm leading-relaxed">
              Dynamically generated questions tailored specifically to your target role (Frontend, Backend, Full Stack, Systems, DevOps) and difficulty level.
            </p>
          </div>

          <div className="glass-panel glass-panel-hover rounded-2xl p-6">
            <div className="w-12 h-12 rounded-xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-purple-400 mb-5">
              <BarChart3 className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold text-white mb-2">Instant Answer Scoring</h3>
            <p className="text-slate-400 text-sm leading-relaxed">
              Receive structured evaluation cards detailing key strengths, missed trade-offs, ideal responses, and specific recommendations.
            </p>
          </div>

          <div className="glass-panel glass-panel-hover rounded-2xl p-6">
            <div className="w-12 h-12 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 mb-5">
              <Calendar className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold text-white mb-2">7-Day Study Plans</h3>
            <p className="text-slate-400 text-sm leading-relaxed">
              Convert your interview weakness areas into an actionable 7-day daily study roadmap with curated practice tasks and time estimates.
            </p>
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="glass-panel rounded-3xl p-8 sm:p-12 border border-slate-800 bg-gradient-to-b from-slate-900/60 to-slate-950">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
            <div>
              <span className="text-xs font-bold text-indigo-400 tracking-wider uppercase">Custom Tailored Mock Interviews</span>
              <h2 className="text-3xl font-extrabold text-white mt-2 mb-4">
                Tailored for Every Engineering Track
              </h2>
              <p className="text-slate-400 text-base mb-6">
                Whether you're preparing for entry-level internships or mid-level full stack positions, select your exact specialization.
              </p>
              <div className="grid grid-cols-2 gap-3">
                {[
                  'Frontend Engineer',
                  'Backend Engineer',
                  'Full Stack Developer',
                  'System Design Specialist',
                  'Data & SQL Engineer',
                  'Behavioral & STAR',
                ].map((role) => (
                  <div key={role} className="flex items-center space-x-2 text-sm text-slate-200 bg-slate-900/90 px-3.5 py-2.5 rounded-lg border border-slate-800">
                    <Target className="w-4 h-4 text-indigo-400 flex-shrink-0" />
                    <span>{role}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-4">
              <div className="bg-slate-900/80 rounded-2xl p-6 border border-slate-800 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-bold text-slate-200">Interview Readiness Rating</span>
                  <span className="text-sm font-extrabold text-indigo-400">88% Ready</span>
                </div>
                <div className="w-full h-3 bg-slate-950 rounded-full overflow-hidden border border-slate-800">
                  <div className="h-full bg-gradient-to-r from-indigo-500 to-emerald-400 w-[88%]" />
                </div>
                <div className="flex justify-between text-xs text-slate-400">
                  <span>5 Sessions Completed</span>
                  <span>Avg Score: 86.4</span>
                </div>
              </div>

              <div className="bg-slate-900/80 rounded-2xl p-6 border border-slate-800 flex items-center justify-between">
                <div>
                  <div className="text-xs text-slate-400">Top Strengths</div>
                  <div className="text-sm font-bold text-emerald-400 mt-1">DOM Virtualization, JWT Auth, SQL Indexing</div>
                </div>
                <ShieldCheck className="w-8 h-8 text-emerald-400" />
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="max-w-4xl mx-auto text-center px-4 pt-12">
        <h2 className="text-3xl font-extrabold text-white">Ready to Boost Your Technical Interview Score?</h2>
        <p className="mt-3 text-slate-400 text-base">
          Join students using CareerPilot AI to master mock interviews.
        </p>
        <div className="mt-8 flex justify-center">
          <Link
            to="/register"
            className="px-8 py-4 rounded-xl font-bold text-white bg-indigo-600 hover:bg-indigo-500 shadow-lg shadow-indigo-600/30 transition-all text-base"
          >
            Create Your Account Now
          </Link>
        </div>
      </section>
    </div>
  );
};
