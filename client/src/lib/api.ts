import { supabase } from './supabase';
import type { InterviewConfig, InterviewQuestion, QuestionEvaluation, StudyPlan } from '../types';

const API_BASE_URL = '/api';

/**
 * Get active Auth Bearer token for API requests
 */
async function getAuthHeader(): Promise<Record<string, string>> {
  try {
    const { data } = await supabase.auth.getSession();
    const token = data.session?.access_token;
    if (token) {
      return { Authorization: `Bearer ${token}` };
    }
  } catch (err) {
    console.warn('Unable to fetch Supabase auth session token:', err);
  }
  return { Authorization: 'Bearer demo-session-token' };
}

export const api = {
  /**
   * Start a new mock interview session and receive Gemini-generated questions
   */
  async startInterview(config: InterviewConfig): Promise<{
    sessionId: string;
    questions: InterviewQuestion[];
    targetRole: string;
    difficulty: string;
    focusArea: string;
  }> {
    const headers = await getAuthHeader();
    const res = await fetch(`${API_BASE_URL}/interview/start`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...headers,
      },
      body: JSON.stringify(config),
    });

    if (!res.ok) {
      const errData = await res.json().catch(() => ({}));
      throw new Error(errData.error || 'Failed to start mock interview session');
    }

    return res.json();
  },

  /**
   * Submit candidate answer and get real-time AI evaluation from Gemini
   */
  async evaluateAnswer(
    sessionId: string,
    questionId: string,
    userAnswer: string
  ): Promise<{
    evaluationId: string;
    evaluation: QuestionEvaluation;
  }> {
    const headers = await getAuthHeader();
    const res = await fetch(`${API_BASE_URL}/interview/evaluate`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...headers,
      },
      body: JSON.stringify({ sessionId, questionId, userAnswer }),
    });

    if (!res.ok) {
      const errData = await res.json().catch(() => ({}));
      throw new Error(errData.error || 'Failed to evaluate answer');
    }

    return res.json();
  },

  /**
   * Complete session and generate summary report
   */
  async completeInterview(sessionId: string): Promise<{
    overallScore: number;
    summaryFeedback: string;
  }> {
    const headers = await getAuthHeader();
    const res = await fetch(`${API_BASE_URL}/interview/complete`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...headers,
      },
      body: JSON.stringify({ sessionId }),
    });

    if (!res.ok) {
      const errData = await res.json().catch(() => ({}));
      throw new Error(errData.error || 'Failed to complete interview session');
    }

    return res.json();
  },

  /**
   * Generate 7-Day personalized study plan with Gemini API
   */
  async generateStudyPlan(
    targetRole: string,
    weaknessAreas: string[],
    recentScores: number[] = [],
    sessionId?: string
  ): Promise<{ planId: string; studyPlan: StudyPlan }> {
    const headers = await getAuthHeader();
    const res = await fetch(`${API_BASE_URL}/study-plan/generate`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...headers,
      },
      body: JSON.stringify({ targetRole, weaknessAreas, recentScores, sessionId }),
    });

    if (!res.ok) {
      const errData = await res.json().catch(() => ({}));
      throw new Error(errData.error || 'Failed to generate study plan');
    }

    return res.json();
  },
};
