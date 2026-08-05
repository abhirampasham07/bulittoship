-- ====================================================================
-- CareerPilot AI — PostgreSQL Migration & Schema Setup
-- Database: Supabase / PostgreSQL
-- Features: Profiles, Mock Interviews, Questions, Evaluations, Study Plans
-- Row Level Security (RLS) & Realtime Enabled
-- ====================================================================

-- 1. Create Profiles Table (linked to Supabase auth.users)
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL DEFAULT '',
  target_role TEXT NOT NULL DEFAULT 'Full Stack Engineer',
  experience_level TEXT NOT NULL DEFAULT 'Entry',
  skills TEXT[] DEFAULT ARRAY['React', 'Node.js', 'JavaScript', 'SQL']::TEXT[],
  target_companies TEXT[] DEFAULT ARRAY['Tech Lead', 'Growth Startups']::TEXT[],
  career_goals TEXT DEFAULT 'Prepare for technical interviews and land entry-level software engineering role.',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Create Interview Sessions Table
CREATE TABLE IF NOT EXISTS public.interview_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  target_role TEXT NOT NULL,
  difficulty TEXT NOT NULL DEFAULT 'Medium',
  focus_area TEXT NOT NULL DEFAULT 'Coding & Problem Solving',
  total_questions INT NOT NULL DEFAULT 5,
  status TEXT NOT NULL DEFAULT 'in_progress', -- 'in_progress', 'completed', 'cancelled'
  overall_score NUMERIC DEFAULT 0,
  summary_feedback TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  completed_at TIMESTAMPTZ
);

-- 3. Create Interview Questions Table
CREATE TABLE IF NOT EXISTS public.interview_questions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id UUID NOT NULL REFERENCES interview_sessions(id) ON DELETE CASCADE,
  question_index INT NOT NULL,
  question_text TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT 'Technical',
  difficulty TEXT NOT NULL DEFAULT 'Medium',
  expected_points JSONB NOT NULL DEFAULT '[]'::jsonb, -- Kept server-side / hidden from client preview
  sample_hint TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. Create Question Evaluations Table
CREATE TABLE IF NOT EXISTS public.question_evaluations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  question_id UUID NOT NULL REFERENCES interview_questions(id) ON DELETE CASCADE,
  session_id UUID NOT NULL REFERENCES interview_sessions(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  user_answer TEXT NOT NULL,
  score NUMERIC NOT NULL DEFAULT 0,
  rating_label TEXT NOT NULL DEFAULT 'Satisfactory', -- 'Excellent', 'Good', 'Needs Improvement', 'Poor'
  key_strengths JSONB DEFAULT '[]'::jsonb,
  missed_points JSONB DEFAULT '[]'::jsonb,
  ideal_answer TEXT NOT NULL DEFAULT '',
  recommendations JSONB DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. Create Study Plans Table
CREATE TABLE IF NOT EXISTS public.study_plans (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  session_id UUID REFERENCES interview_sessions(id) ON DELETE SET NULL,
  target_role TEXT NOT NULL,
  overview TEXT NOT NULL,
  weakness_areas JSONB DEFAULT '[]'::jsonb,
  daily_schedule JSONB NOT NULL DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable Row Level Security (RLS) on all tables
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.interview_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.interview_questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.question_evaluations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.study_plans ENABLE ROW LEVEL SECURITY;

-- ====================================================================
-- RLS POLICIES
-- ====================================================================

-- Profiles Policies
CREATE POLICY "Users can view their own profile"
  ON public.profiles FOR SELECT
  USING (auth.uid() = id);

CREATE POLICY "Users can update their own profile"
  ON public.profiles FOR UPDATE
  USING (auth.uid() = id);

CREATE POLICY "Users can insert their own profile"
  ON public.profiles FOR INSERT
  WITH CHECK (auth.uid() = id);

-- Interview Sessions Policies
CREATE POLICY "Users can view their own interview sessions"
  ON public.interview_sessions FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own interview sessions"
  ON public.interview_sessions FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own interview sessions"
  ON public.interview_sessions FOR UPDATE
  USING (auth.uid() = user_id);

-- Interview Questions Policies
CREATE POLICY "Users can view questions from their own sessions"
  ON public.interview_questions FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.interview_sessions
      WHERE interview_sessions.id = interview_questions.session_id
      AND interview_sessions.user_id = auth.uid()
    )
  );

CREATE POLICY "Users or Service Role can insert questions"
  ON public.interview_questions FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.interview_sessions
      WHERE interview_sessions.id = interview_questions.session_id
      AND interview_sessions.user_id = auth.uid()
    )
  );

-- Question Evaluations Policies
CREATE POLICY "Users can view their own question evaluations"
  ON public.question_evaluations FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own question evaluations"
  ON public.question_evaluations FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Study Plans Policies
CREATE POLICY "Users can view their own study plans"
  ON public.study_plans FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own study plans"
  ON public.study_plans FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- ====================================================================
-- AUTOMATIC PROFILE CREATION TRIGGER
-- ====================================================================
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name, target_role, experience_level)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'full_name', 'Student User'),
    COALESCE(NEW.raw_user_meta_data->>'target_role', 'Full Stack Engineer'),
    COALESCE(NEW.raw_user_meta_data->>'experience_level', 'Entry')
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger execution on auth.users insert
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Realtime Configuration
ALTER PUBLICATION supabase_realtime ADD TABLE public.interview_sessions;
ALTER PUBLICATION supabase_realtime ADD TABLE public.question_evaluations;
