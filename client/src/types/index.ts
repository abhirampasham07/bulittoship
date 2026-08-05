export interface UserProfile {
  id: string;
  full_name: string;
  target_role: string;
  experience_level: 'Entry' | 'Junior' | 'Mid' | 'Senior';
  skills: string[];
  target_companies: string[];
  career_goals?: string;
  created_at?: string;
}

export interface InterviewConfig {
  targetRole: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  focusArea: 'Coding & Problem Solving' | 'System Design' | 'Frontend Architecture' | 'Behavioral' | 'Database & SQL';
  totalQuestions: number;
}

export interface InterviewQuestion {
  id: string;
  question_index: number;
  question_text: string;
  category: string;
  difficulty: string;
  sample_hint?: string;
}

export interface QuestionEvaluation {
  id?: string;
  score: number;
  rating_label: 'Excellent' | 'Good' | 'Needs Improvement' | 'Poor';
  key_strengths: string[];
  missed_points: string[];
  ideal_answer: string;
  recommendations: string[];
}

export interface InterviewSession {
  id: string;
  user_id: string;
  target_role: string;
  difficulty: string;
  focus_area: string;
  total_questions: number;
  status: 'in_progress' | 'completed' | 'cancelled';
  overall_score: number;
  summary_feedback?: string;
  created_at: string;
  completed_at?: string;
}

export interface DailyStudyTask {
  day: number;
  title: string;
  focus_topics: string[];
  practice_task: string;
  estimated_minutes: number;
  completed?: boolean;
}

export interface StudyPlan {
  id: string;
  user_id: string;
  session_id?: string;
  target_role: string;
  overview: string;
  weakness_areas: string[];
  daily_schedule: DailyStudyTask[];
  created_at: string;
}
