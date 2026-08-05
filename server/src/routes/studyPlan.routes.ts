import { Router, Response } from 'express';
import { z } from 'zod';
import { requireAuth, AuthenticatedRequest } from '../middleware/auth.middleware.js';
import { supabaseAdmin, supabaseAnon } from '../lib/supabase.js';
import { generateStudyPlanWithGemini } from '../services/gemini.service.js';

const router = Router();

const GenerateStudyPlanSchema = z.object({
  targetRole: z.string().default('Full Stack Engineer'),
  weaknessAreas: z.array(z.string()).default([]),
  recentScores: z.array(z.number()).default([80, 85]),
  sessionId: z.string().optional(),
});

/**
 * POST /api/study-plan/generate
 * Generates a 7-day personalized study plan using Gemini AI
 */
router.post('/generate', requireAuth, async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const parseResult = GenerateStudyPlanSchema.safeParse(req.body);
    if (!parseResult.success) {
      res.status(400).json({ error: 'Invalid input payload', details: parseResult.error.format() });
      return;
    }

    const { targetRole, weaknessAreas, recentScores, sessionId } = parseResult.data;
    const userId = req.user?.id || 'demo-user-id';

    // Generate study plan with Gemini
    const plan = await generateStudyPlanWithGemini(targetRole, weaknessAreas, recentScores);

    const client = supabaseAdmin || supabaseAnon;
    let planId = 'plan-' + Date.now();

    if (client) {
      const { data: dbPlan, error: planErr } = await client
        .from('study_plans')
        .insert({
          user_id: userId,
          session_id: sessionId && !sessionId.startsWith('demo-') ? sessionId : null,
          target_role: targetRole,
          overview: plan.overview,
          weakness_areas: plan.weakness_areas,
          daily_schedule: plan.daily_schedule,
        })
        .select()
        .single();

      if (planErr) {
        console.error('Error saving study plan to Supabase:', planErr);
      } else if (dbPlan) {
        planId = dbPlan.id;
      }
    }

    res.status(201).json({
      success: true,
      planId,
      studyPlan: plan,
    });
  } catch (error) {
    console.error('Error generating study plan:', error);
    res.status(500).json({ error: 'Failed to generate study plan' });
  }
});

export default router;
