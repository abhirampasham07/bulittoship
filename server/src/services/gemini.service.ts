import { GoogleGenAI } from '@google/genai';
import { z } from 'zod';
import { config } from '../config/env.js';

const ai = config.geminiApiKey ? new GoogleGenAI({ apiKey: config.geminiApiKey }) : null;

// Zod Schemas for LLM response validation
export const QuestionSchema = z.object({
  question_index: z.number(),
  question_text: z.string(),
  category: z.string(),
  difficulty: z.string(),
  expected_points: z.array(z.string()),
  sample_hint: z.string().optional().default('Focus on clean code, edge cases, and explaining your thought process clearly.'),
});

export const QuestionsArraySchema = z.array(QuestionSchema);

export const EvaluationSchema = z.object({
  score: z.number().min(0).max(100),
  rating_label: z.enum(['Excellent', 'Good', 'Needs Improvement', 'Poor']),
  key_strengths: z.array(z.string()),
  missed_points: z.array(z.string()),
  ideal_answer: z.string(),
  recommendations: z.array(z.string()),
});

export const StudyPlanSchema = z.object({
  overview: z.string(),
  target_role: z.string(),
  weakness_areas: z.array(z.string()),
  daily_schedule: z.array(
    z.object({
      day: z.number(),
      title: z.string(),
      focus_topics: z.array(z.string()),
      practice_task: z.string(),
      estimated_minutes: z.number(),
    })
  ),
});

export type GeneratedQuestion = z.infer<typeof QuestionSchema>;
export type EvaluationResult = z.infer<typeof EvaluationSchema>;
export type StudyPlanResult = z.infer<typeof StudyPlanSchema>;

/**
 * Clean and parse JSON output from Gemini model responses
 */
function cleanJsonOutput(text: string): string {
  let cleaned = text.trim();
  if (cleaned.startsWith('```json')) {
    cleaned = cleaned.replace(/^```json/, '').replace(/```$/, '').trim();
  } else if (cleaned.startsWith('```')) {
    cleaned = cleaned.replace(/^```/, '').replace(/```$/, '').trim();
  }
  return cleaned;
}

/**
 * Generate interview questions based on role, difficulty, and focus area using Gemini API
 */
export async function generateQuestionsFromGemini(
  targetRole: string,
  difficulty: string,
  focusArea: string,
  count: number = 5
): Promise<GeneratedQuestion[]> {
  const prompt = `You are a Senior Principal Software Engineer and hiring manager conducting a technical interview for a candidate targeting the position: "${targetRole}".

Target Difficulty: ${difficulty}
Focus Area: ${focusArea}
Number of Questions Needed: ${count}

Generate exactly ${count} realistic, challenging, and clear interview questions tailored for this role and focus area.

Return ONLY a valid JSON array of objects with the exact schema below. Do not include markdown code block formatting or extraneous commentary outside the JSON.

JSON Schema:
[
  {
    "question_index": 1,
    "question_text": "Detailed question text here",
    "category": "${focusArea}",
    "difficulty": "${difficulty}",
    "expected_points": [
      "Key concept 1 candidate should mention",
      "Key concept 2 candidate should mention",
      "Key architectural or trade-off consideration"
    ],
    "sample_hint": "Brief hint to nudge candidate if stuck"
  }
]`;

  if (!ai) {
    console.warn('⚠️ GEMINI_API_KEY not configured. Using fallback interview questions generator.');
    return getFallbackQuestions(targetRole, difficulty, focusArea, count);
  }

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        temperature: 0.7,
      },
    });

    const rawText = response.text || '';
    const cleaned = cleanJsonOutput(rawText);
    const parsed = JSON.parse(cleaned);

    const validated = QuestionsArraySchema.parse(parsed);
    return validated;
  } catch (error) {
    console.error('Gemini API question generation error:', error);
    return getFallbackQuestions(targetRole, difficulty, focusArea, count);
  }
}

/**
 * Evaluate student's answer against expected points and role standard
 */
export async function evaluateAnswerWithGemini(
  questionText: string,
  expectedPoints: string[],
  userAnswer: string,
  targetRole: string
): Promise<EvaluationResult> {
  const prompt = `You are an expert technical interviewer evaluating a candidate's answer for the position of "${targetRole}".

Question:
"${questionText}"

Expected Key Answer Points:
${expectedPoints.map((pt, i) => `${i + 1}. ${pt}`).join('\n')}

Candidate's Answer:
"${userAnswer}"

Evaluate the candidate's answer thoroughly. Assess technical accuracy, depth, clarity, and missing details.

Return ONLY a valid JSON object matching the following structure:

{
  "score": 85, // Integer from 0 to 100
  "rating_label": "Good", // One of: "Excellent", "Good", "Needs Improvement", "Poor"
  "key_strengths": [
    "Specific strong point 1 in their answer",
    "Specific strong point 2"
  ],
  "missed_points": [
    "Important concept or edge case they failed to address",
    "Trade-off or optimization detail left out"
  ],
  "ideal_answer": "A concise, exemplar model answer addressing all core concepts clearly and professionally.",
  "recommendations": [
    "Actionable study tip 1 to strengthen this area",
    "Actionable tip 2"
  ]
}`;

  if (!ai) {
    console.warn('⚠️ GEMINI_API_KEY not configured. Using fallback answer evaluation.');
    return getFallbackEvaluation(userAnswer, expectedPoints);
  }

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        temperature: 0.3,
      },
    });

    const rawText = response.text || '';
    const cleaned = cleanJsonOutput(rawText);
    const parsed = JSON.parse(cleaned);

    return EvaluationSchema.parse(parsed);
  } catch (error) {
    console.error('Gemini API evaluation error:', error);
    return getFallbackEvaluation(userAnswer, expectedPoints);
  }
}

/**
 * Generate 7-day personalized study plan based on weak areas
 */
export async function generateStudyPlanWithGemini(
  targetRole: string,
  weaknessAreas: string[],
  recentScores: number[]
): Promise<StudyPlanResult> {
  const prompt = `You are an AI Career Coach creating a 7-day intensive interview preparation study plan for an entry-level developer preparing for a "${targetRole}" position.

Identified Weak Areas from Mock Interviews:
${weaknessAreas.length > 0 ? weaknessAreas.map((w) => `- ${w}`).join('\n') : '- Core Algorithm Trade-offs\n- System Scalability\n- Code Cleanliness'}

Recent Mock Interview Scores: ${recentScores.join(', ')} / 100

Generate a highly structured 7-day study plan with actionable daily goals, focused topics, practice tasks, and time estimates.

Return ONLY a valid JSON object:
{
  "overview": "Encouraging summary outlining the candidate's path to interview mastery.",
  "target_role": "${targetRole}",
  "weakness_areas": ${JSON.stringify(weaknessAreas)},
  "daily_schedule": [
    {
      "day": 1,
      "title": "Day 1 Focus Title",
      "focus_topics": ["Topic 1", "Topic 2"],
      "practice_task": "Concrete coding or system design exercise to complete",
      "estimated_minutes": 60
    }
  ]
}`;

  if (!ai) {
    console.warn('⚠️ GEMINI_API_KEY not configured. Using fallback study plan.');
    return getFallbackStudyPlan(targetRole, weaknessAreas);
  }

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        temperature: 0.5,
      },
    });

    const rawText = response.text || '';
    const cleaned = cleanJsonOutput(rawText);
    const parsed = JSON.parse(cleaned);

    return StudyPlanSchema.parse(parsed);
  } catch (error) {
    console.error('Gemini API study plan error:', error);
    return getFallbackStudyPlan(targetRole, weaknessAreas);
  }
}

// Fallback Generators for offline / unconfigured API Key environments
function getFallbackQuestions(
  targetRole: string,
  difficulty: string,
  focusArea: string,
  count: number
): GeneratedQuestion[] {
  const sampleBank: Record<string, GeneratedQuestion[]> = {
    'Coding & Problem Solving': [
      {
        question_index: 1,
        question_text: `Explain how you would optimize a web application experiencing slow rendering of dynamic lists with 10,000+ items in ${targetRole} development.`,
        category: 'Performance Optimization',
        difficulty: difficulty,
        expected_points: [
          'Use windowing or virtualization libraries (e.g. react-window or virtual scroll)',
          'Implement pagination or infinite scrolling with intersection observer',
          'Debounce/throttle search input events and optimize React re-renders with memoization',
        ],
        sample_hint: 'Consider DOM memory overhead and virtualization strategies.',
      },
      {
        question_index: 2,
        question_text: 'Describe the differences between microservices architecture and a monolithic application. What are the key trade-offs in deployment, state management, and debugging?',
        category: 'System Design & Architecture',
        difficulty: difficulty,
        expected_points: [
          'Monoliths simplify deployment and local debugging but scale as a single unit',
          'Microservices allow independent scaling and tech stack choices but add distributed tracing complexity',
          'Data consistency challenges with distributed transactions and saga patterns',
        ],
        sample_hint: 'Think about operational complexity vs organizational scaling.',
      },
      {
        question_index: 3,
        question_text: 'How does async event handling work in JavaScript/Node.js? Explain the event loop, microtask queue, and macrotask queue.',
        category: 'Core Fundamentals',
        difficulty: difficulty,
        expected_points: [
          'Call stack execution, web APIs / libuv worker pool',
          'Microtasks (Promises, process.nextTick) execute before Macrotasks (setTimeout, setImmediate)',
          'Non-blocking I/O model allowing high concurrency on single thread',
        ],
        sample_hint: 'Detail the execution order between Promise.then and setTimeout.',
      },
      {
        question_index: 4,
        question_text: 'How do you secure RESTful APIs against common vulnerabilities like CSRF, SQL Injection, and JWT hijacking?',
        category: 'Security Engineering',
        difficulty: difficulty,
        expected_points: [
          'Use parameterized queries or ORMs to prevent SQL Injection',
          'Store JWTs in HTTP-only SameSite cookies or use short-lived access tokens',
          'Implement Rate Limiting, Helmet headers, CORS policies, and input validation with Zod',
        ],
        sample_hint: 'Mention HTTP headers, input sanitization, and token storage options.',
      },
      {
        question_index: 5,
        question_text: 'Walk through how you design an idempotent database operation or API endpoint for processing financial transactions.',
        category: 'API Design',
        difficulty: difficulty,
        expected_points: [
          'Idempotency keys passed in headers or payload stored in Redis/DB',
          'Database transactions with row locking or optimistic concurrency control',
          'Returning cached response for duplicate retries without re-executing state change',
        ],
        sample_hint: 'Think about request retry mechanics and duplicate key prevention.',
      },
    ],
  };

  const pool = sampleBank['Coding & Problem Solving'];
  return pool.slice(0, count);
}

function getFallbackEvaluation(userAnswer: string, expectedPoints: string[]): EvaluationResult {
  const wordCount = userAnswer.trim().split(/\s+/).length;
  const score = Math.min(95, Math.max(55, Math.floor(wordCount * 1.5 + 40)));
  const rating_label = score >= 85 ? 'Excellent' : score >= 75 ? 'Good' : 'Needs Improvement';

  return {
    score,
    rating_label,
    key_strengths: [
      'Clear attempt to address the core requirements',
      'Demonstrates fundamental technical vocabulary',
    ],
    missed_points: expectedPoints.slice(0, 2),
    ideal_answer: `A comprehensive answer should explicitly highlight: ${expectedPoints.join('; ')}. Structured explanations with real-world examples yield highest interview ratings.`,
    recommendations: [
      'Practice framing answers using the STAR method (Situation, Task, Action, Result)',
      'Explicitly discuss trade-offs and edge cases during technical explanations',
    ],
  };
}

function getFallbackStudyPlan(targetRole: string, weaknessAreas: string[]): StudyPlanResult {
  return {
    overview: `Structured 7-day preparation roadmap tailored for ${targetRole} candidates aiming for technical excellence.`,
    target_role: targetRole,
    weakness_areas: weaknessAreas.length > 0 ? weaknessAreas : ['Algorithm Efficiency', 'System Design Trade-offs', 'Security Best Practices'],
    daily_schedule: [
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
    ],
  };
}
