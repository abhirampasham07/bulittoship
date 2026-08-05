import { Router, Response } from 'express';
import { z } from 'zod';
import { requireAuth, AuthenticatedRequest } from '../middleware/auth.middleware.js';
import { supabaseAdmin, supabaseAnon } from '../lib/supabase.js';
import {
  generateQuestionsFromGemini,
  evaluateAnswerWithGemini,
} from '../services/gemini.service.js';

const router = Router();

const StartSessionSchema = z.object({
  targetRole: z.string().min(1, 'Target role is required'),
  difficulty: z.string().default('Medium'),
  focusArea: z.string().default('Coding & Problem Solving'),
  totalQuestions: z.number().min(1).max(10).default(5),
});

const EvaluateAnswerSchema = z.object({
  sessionId: z.string().uuid(),
  questionId: z.string().uuid(),
  userAnswer: z.string().min(2, 'Answer must be at least 2 characters long'),
});

const CompleteSessionSchema = z.object({
  sessionId: z.string().uuid(),
});

/**
 * POST /api/interview/start
 * Generates interview questions via Gemini and creates an active interview session
 */
router.post('/start', requireAuth, async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const parseResult = StartSessionSchema.safeParse(req.body);
    if (!parseResult.success) {
      res.status(400).json({ error: 'Invalid input payload', details: parseResult.error.format() });
      return;
    }

    const { targetRole, difficulty, focusArea, totalQuestions } = parseResult.data;
    const userId = req.user?.id || 'demo-user-id';

    // 1. Generate questions using Gemini AI
    const generatedQuestions = await generateQuestionsFromGemini(
      targetRole,
      difficulty,
      focusArea,
      totalQuestions
    );

    const client = supabaseAdmin || supabaseAnon;
    let sessionId = 'demo-session-' + Date.now();

    if (client) {
      // 2. Insert interview session record into Supabase
      const { data: sessionData, error: sessionErr } = await client
        .from('interview_sessions')
        .insert({
          user_id: userId,
          target_role: targetRole,
          difficulty: difficulty,
          focus_area: focusArea,
          total_questions: totalQuestions,
          status: 'in_progress',
        })
        .select()
        .single();

      if (sessionErr) {
        console.error('Supabase session creation error:', sessionErr);
      } else if (sessionData) {
        sessionId = sessionData.id;

        // 3. Insert questions into database (with expected_points stored securely server-side)
        const questionRecords = generatedQuestions.map((q, idx) => ({
          session_id: sessionId,
          question_index: idx + 1,
          question_text: q.question_text,
          category: q.category || focusArea,
          difficulty: q.difficulty || difficulty,
          expected_points: q.expected_points || [],
          sample_hint: q.sample_hint || '',
        }));

        const { error: questionsErr } = await client.from('interview_questions').insert(questionRecords);
        if (questionsErr) {
          console.error('Supabase question insertion error:', questionsErr);
        }
      }
    }

    // 4. Sanitize output: HIDE expected_points from frontend response!
    const clientQuestions = generatedQuestions.map((q, idx) => ({
      id: q.question_index ? `q-${q.question_index}` : `q-${idx + 1}`,
      question_index: idx + 1,
      question_text: q.question_text,
      category: q.category || focusArea,
      difficulty: q.difficulty || difficulty,
      sample_hint: q.sample_hint,
    }));

    res.status(201).json({
      success: true,
      sessionId,
      targetRole,
      difficulty,
      focusArea,
      totalQuestions: clientQuestions.length,
      questions: clientQuestions,
    });
  } catch (error) {
    console.error('Error starting interview session:', error);
    res.status(500).json({ error: 'Failed to initialize interview session' });
  }
});

/**
 * POST /api/interview/evaluate
 * Evaluates candidate's answer using Gemini AI and stores result
 */
router.post('/evaluate', requireAuth, async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const parseResult = EvaluateAnswerSchema.safeParse(req.body);
    if (!parseResult.success) {
      res.status(400).json({ error: 'Invalid input payload', details: parseResult.error.format() });
      return;
    }

    const { sessionId, questionId, userAnswer } = parseResult.data;
    const userId = req.user?.id || 'demo-user-id';

    const client = supabaseAdmin || supabaseAnon;
    let expectedPoints: string[] = [
      'Technical accuracy & fundamental concepts',
      'Handling edge cases & performance implications',
      'Structured communication & clarity',
    ];
    let questionText = 'Technical Interview Question';
    let targetRole = 'Software Engineer';

    // Fetch question from Supabase if client is available
    if (client) {
      const { data: qData } = await client
        .from('interview_questions')
        .select('question_text, expected_points, session_id')
        .eq('id', questionId)
        .maybeSingle();

      if (qData) {
        questionText = qData.question_text;
        expectedPoints = qData.expected_points || expectedPoints;

        // Fetch session target role
        const { data: sData } = await client
          .from('interview_sessions')
          .select('target_role')
          .eq('id', sessionId)
          .maybeSingle();
        if (sData) targetRole = sData.target_role;
      }
    }

    // Evaluate answer with Gemini AI
    const evaluation = await evaluateAnswerWithGemini(
      questionText,
      expectedPoints,
      userAnswer,
      targetRole
    );

    let evaluationId = 'eval-' + Date.now();

    // Store evaluation in Supabase database
    if (client) {
      const { data: evalRecord, error: evalErr } = await client
        .from('question_evaluations')
        .insert({
          question_id: questionId.startsWith('q-') ? null : questionId,
          session_id: sessionId.startsWith('demo-') ? null : sessionId,
          user_id: userId,
          user_answer: userAnswer,
          score: evaluation.score,
          rating_label: evaluation.rating_label,
          key_strengths: evaluation.key_strengths,
          missed_points: evaluation.missed_points,
          ideal_answer: evaluation.ideal_answer,
          recommendations: evaluation.recommendations,
        })
        .select()
        .single();

      if (evalErr) {
        console.error('Error saving evaluation to Supabase:', evalErr);
      } else if (evalRecord) {
        evaluationId = evalRecord.id;
      }
    }

    res.status(200).json({
      success: true,
      evaluationId,
      sessionId,
      questionId,
      evaluation,
    });
  } catch (error) {
    console.error('Error evaluating answer:', error);
    res.status(500).json({ error: 'Failed to evaluate answer' });
  }
});

/**
 * POST /api/interview/complete
 * Concludes session, aggregates scores, and saves final report
 */
router.post('/complete', requireAuth, async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const parseResult = CompleteSessionSchema.safeParse(req.body);
    if (!parseResult.success) {
      res.status(400).json({ error: 'Invalid input payload', details: parseResult.error.format() });
      return;
    }

    const { sessionId } = parseResult.data;
    const client = supabaseAdmin || supabaseAnon;

    let overallScore = 82;
    let summaryFeedback = 'Strong performance on core architectural concepts. Work on articulating trade-offs and edge case testing.';

    if (client && !sessionId.startsWith('demo-')) {
      // Calculate average score from evaluations
      const { data: evalData } = await client
        .from('question_evaluations')
        .select('score')
        .eq('session_id', sessionId);

      if (evalData && evalData.length > 0) {
        const total = evalData.reduce((acc, curr) => acc + Number(curr.score), 0);
        overallScore = Math.round(total / evalData.length);
      }

      // Update session status to completed
      await client
        .from('interview_sessions')
        .update({
          status: 'completed',
          overall_score: overallScore,
          summary_feedback: summaryFeedback,
          completed_at: new Date().toISOString(),
        })
        .eq('id', sessionId);
    }

    res.status(200).json({
      success: true,
      sessionId,
      status: 'completed',
      overallScore,
      summaryFeedback,
    });
  } catch (error) {
    console.error('Error completing session:', error);
    res.status(500).json({ error: 'Failed to complete interview session' });
  }
});

export default router;
