# CareerPilot AI — Real-Time AI Interview Preparation Coach

CareerPilot AI is a full-stack Generative AI application designed to help undergraduate students and entry-level developers prepare for technical software engineering interviews with real-time AI mock interviews, instant answer evaluation, hidden expected points, and personalized 7-day study plans powered by the Gemini API.

---

## 🌟 What Was Built

- **Landing Page**: Modern glassmorphism hero section, feature breakdown, candidate readiness badges, and instant demo access.
- **Student Authentication & Demo Mode**: Supabase Auth (email/password registration & login) with a 1-click workshop demo mode for offline or quick evaluation setups.
- **Student Onboarding & Profile Setup**: Customization of target engineering roles (*Frontend, Backend, Full Stack, System Design, Data/SQL*), experience level, skills, and target tech companies.
- **Candidate Readiness Dashboard**: Live readiness percentage gauge, mock interview history metrics, total sessions, and average Gemini score.
- **Gemini AI Question Generator**: Server-side structured question generation based on role, difficulty level (*Easy, Medium, Hard*), and focus area (*Coding, System Design, Frontend, Behavioral, Database*).
- **Hidden Server-Side Expected Points**: Expected answer points are strictly generated and stored on the backend and Supabase, preventing candidate exposure before submission.
- **Live Mock Interview Interface**: Real-time session timer, question cards, hint toggles, markdown response input, and instant Gemini evaluation cards (score 0-100, rating label, key strengths, missed trade-offs, model exemplar answer, and recommendations).
- **Interview Performance Report**: Full session summary report with question-by-question breakdown, aggregate score, and Gemini overall feedback.
- **Personalized 7-Day Study Plan**: Custom study schedule generator analyzing candidate weakness areas and generating a day-by-day roadmap with practice tasks and time estimates.
- **History Archive**: Searchable archive of past mock interviews with score pills, difficulty filters, and historical report review.
- **Production Readiness**: Security headers (Helmet), CORS configuration, rate limiting, Zod payload validation, and clean mobile responsive layout.

---

## 🛠️ Technology Stack

- **Frontend**: React.js 18, TypeScript, Vite 5, Tailwind CSS v4, Lucide React Icons, React Router DOM v7, Zod.
- **Backend**: Node.js, Express.js, TypeScript, Official `@google/genai` SDK (`gemini-2.5-flash`), Helmet, Cors, Express Rate Limit, Zod.
- **Database & Auth**: Supabase PostgreSQL database, Row Level Security (RLS) policies, Realtime subscriptions, Supabase JS Client v2.

---

## 📁 Key Project Files

```
bulittoship/
├── client/                                  # Vite + React + TypeScript Frontend
│   ├── src/
│   │   ├── components/
│   │   │   ├── Navbar.tsx                   # Header with logo, navigation & demo status
│   │   │   └── ProtectedRoute.tsx           # Route authentication guard
│   │   ├── context/
│   │   │   └── AuthContext.tsx              # Supabase Auth & Workshop Demo Mode state
│   │   ├── lib/
│   │   │   ├── api.ts                       # Backend Express REST API client
│   │   │   └── supabase.ts                  # Supabase JS client helper
│   │   ├── pages/
│   │   │   ├── LandingPage.tsx              # Hero & marketing landing page
│   │   │   ├── LoginPage.tsx                # Sign in & quick demo login
│   │   │   ├── RegisterPage.tsx             # Student signup page
│   │   │   ├── OnboardingPage.tsx           # Profile setup & skills configuration
│   │   │   ├── DashboardPage.tsx            # Protected readiness dashboard
│   │   │   ├── InterviewSetupPage.tsx       # Mock interview configuration page
│   │   │   ├── MockInterviewPage.tsx        # Active live mock interview interface
│   │   │   ├── InterviewReportPage.tsx      # Session report & evaluation breakdown
│   │   │   ├── StudyPlanPage.tsx            # Interactive 7-day study plan
│   │   │   └── HistoryPage.tsx              # Searchable past interview archive
│   │   ├── types/index.ts                   # Data models & interfaces
│   │   ├── App.tsx                          # Application router
│   │   ├── index.css                        # Tailwind & glassmorphism CSS
│   │   └── main.tsx                         # Client entrypoint
│   └── vite.config.ts                       # Vite configuration & proxy setup
│
├── server/                                  # Node.js + Express + TypeScript Backend
│   ├── src/
│   │   ├── config/env.ts                    # Environment variables loader
│   │   ├── lib/supabase.ts                  # Supabase admin client
│   │   ├── middleware/auth.middleware.ts    # Bearer JWT verification middleware
│   │   ├── routes/
│   │   │   ├── interview.routes.ts          # /api/interview endpoints (start, evaluate, complete)
│   │   │   └── studyPlan.routes.ts          # /api/study-plan endpoint
│   │   ├── services/
│   │   │   └── gemini.service.ts            # @google/genai SDK integration & Zod schemas
│   │   └── index.ts                         # Express server entrypoint
│   └── tsconfig.json                        # TypeScript server configuration
│
└── supabase/
    └── migrations/
        └── 01_initial_schema.sql            # PostgreSQL schema, RLS policies, & trigger
```

---

## ⚡ How to Run Locally

### Prerequisites
Make sure Node.js (v18+ or v20+) and npm are installed on your machine.

### 1. Start the Backend Server

```bash
cd server
npm install
npm run dev
```

The Express server will start on `http://localhost:5001`.

### 2. Start the Frontend Client

In a new terminal window:

```bash
cd client
npm install
npm run dev
```

The React frontend will start on `http://localhost:3000`.

---

## 🔐 Environment Variables Configuration

### Backend (`server/.env`)

Create a `.env` file inside the `server/` directory:

```env
PORT=5001
NODE_ENV=development

# Gemini API Key (Get yours at https://aistudio.google.com/)
GEMINI_API_KEY=your_gemini_api_key_here

# Supabase Credentials (Optional for local demo mode)
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key
SUPABASE_ANON_KEY=your_supabase_anon_key
```

> **Note**: If `GEMINI_API_KEY` is omitted, the server automatically operates in Workshop Demo Mode with fallback technical questions and evaluations.

### Frontend (`client/.env`)

Create a `.env` file inside the `client/` directory:

```env
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

---

## 🗄️ Supabase Setup & Database Migrations

1. Go to [Supabase](https://supabase.com/) and create a new PostgreSQL project.
2. Open the **SQL Editor** in your Supabase Dashboard.
3. Paste the contents of `supabase/migrations/01_initial_schema.sql`.
4. Click **Run** to execute the script.

This creates the required tables (`profiles`, `interview_sessions`, `interview_questions`, `question_evaluations`, `study_plans`), enables Row Level Security (RLS) policies, sets up the automatic profile creation trigger upon signup, and configures Realtime channels.

---

## 🧪 Testing Steps

1. **Quick Workshop Demo Mode**:
   - Open `http://localhost:3000`.
   - Click **Instant Demo Mode (1-Click)** or **Quick Demo Login**.
   - Navigate to **Mock Interview**, select your target role and difficulty, and click **Begin Real-Time Mock Interview**.
   - Type a response to the question and submit. Observe the instant Gemini evaluation card (score, strengths, missed points, model answer).
   - Complete the interview to generate your **7-Day Personal Study Plan**.

2. **Full Supabase Auth & Realtime Testing**:
   - Configure your `.env` keys.
   - Register a new user at `/register`.
   - Complete your student profile at `/onboarding`.
   - Start an interview, submit answers, and check your saved records in `/history`.

---

## 🚀 Deployment Instructions

### Frontend (Vercel / Netlify)
- Root Directory: `client`
- Build Command: `npm run build`
- Output Directory: `dist`

### Backend (Render / Railway / Firebase App Hosting)
- Root Directory: `server`
- Build Command: `npm run build`
- Start Command: `npm start`
- Environment Variables: Add `GEMINI_API_KEY`, `SUPABASE_URL`, and `SUPABASE_SERVICE_ROLE_KEY`.

---

## ✅ Acceptance Criteria Checklist

- [x] User can register (`/register`).
- [x] User can log in (`/login` & demo mode).
- [x] User can log out.
- [x] Protected dashboard blocks unauthenticated users (`ProtectedRoute`).
- [x] User can complete profile (`/onboarding`).
- [x] User can start mock interview (`/interview/setup`).
- [x] Backend generates questions using Gemini API (`@google/genai`).
- [x] Expected points are hidden from frontend until evaluation.
- [x] User can submit answers.
- [x] Backend evaluates answers using Gemini AI.
- [x] Evaluation is saved in Supabase / session state.
- [x] User can navigate questions and complete interview session.
- [x] Final report is generated (`/interview/report/:sessionId`).
- [x] Personal 7-day study plan is generated (`/study-plan`).
- [x] Dashboard metrics update dynamically.
- [x] History page shows past interviews (`/history`).
- [x] RLS policies prevent cross-user access.
- [x] Gemini API key is never exposed to client.
- [x] Service role key is never exposed to client.
- [x] Loading states and friendly error messages are visible throughout.
- [x] Responsive dark mode glassmorphism UI works on mobile and desktop.
- [x] Production build succeeds (`tsc -b && vite build` & `tsc`).
