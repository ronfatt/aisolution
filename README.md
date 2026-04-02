# SOLACE

SOLACE is a production-oriented MVP for a solution-focused emotional support platform built with Next.js 16, TypeScript, Tailwind CSS, shadcn-style UI primitives, Supabase, and the OpenAI Responses API with Structured Outputs.

## Product positioning

SOLACE is a solution-focused emotional support platform for emotional support,
goal-oriented guidance, daily tracking, risk triage, and human escalation.

Product boundaries are fixed:

- SOLACE is not a medical diagnosis platform
- SOLACE is not a replacement for psychiatry or emergency care
- SOLACE does not provide medication advice
- SOLACE does not claim to treat depression or any mental illness
- If risk is high, the product must stop normal AI support and enter crisis flow

## Core product flows

- Email/password authentication with Supabase Auth
- Onboarding intake wizard
- AI support guide chat with server-side orchestration
- Daily emotional check-ins and history
- Weekly reflection generator
- Action plans created from conversation
- Human coach booking requests
- Admin dashboard for risk flags
- Crisis redirect flow when high-risk language appears

## Guardrails

- SOLACE is not a diagnosis or treatment platform
- The AI guide never diagnoses mental illness
- The AI guide never recommends medication
- The AI guide is a `Solution-Focused Emotional Support Guide`, not a therapist
- High-risk language stops normal conversation and redirects into crisis support
- Sensitive tables stay behind server-side writes and Supabase RLS

## Tech stack

- Next.js 16 App Router
- TypeScript
- Tailwind CSS v4
- shadcn/ui-style component architecture in `components/ui`
- Supabase Auth, Postgres, and Storage
- OpenAI Responses API with Structured Outputs
- Zod validation on inputs and AI outputs

## UI direction

The first UI version should feel:

- calm
- safe
- clean
- gentle
- grounded

Design rules:

- Use off-white, light gray, and muted blue-green tones
- Prefer `2xl`-style rounded corners and soft shadows
- Keep generous whitespace and uncluttered layouts
- Use clear, stable typography instead of dramatic or emotional styling
- Keep chat closer to a calm journaling app than a customer support console

## App structure

```text
app/
  (marketing)/
    page.tsx
  (auth)/
    login/page.tsx
    signup/page.tsx
  api/
    action-plans/[planId]/route.ts
    admin/risk-flags/route.ts
    admin/risk-flags/[riskFlagId]/route.ts
    auth/login/route.ts
    auth/logout/route.ts
    auth/signup/route.ts
    bookings/create/route.ts
    chat/respond/route.ts
    checkin/route.ts
    intake/analyze/route.ts
    weekly-review/route.ts
  admin/page.tsx
  admin/risk-flags/page.tsx
  chat/page.tsx
  checkin/page.tsx
  crisis/page.tsx
  onboarding/page.tsx
  support/page.tsx
  weekly-review/page.tsx
  dashboard/page.tsx
  globals.css
  layout.tsx

components/
  ActionPlanCard.tsx
  ChatPanel.tsx
  CheckinCard.tsx
  RiskBanner.tsx
  WeeklyReviewCard.tsx
  ui/

lib/
  ai.ts
  auth.ts
  risk.ts
  rate-limit.ts
  schemas.ts
  supabase.ts

db/
  migrations/
    20260402163000_solace_init.sql
  seed.sql

types/
  ai.ts
  db.ts
```

## Environment variables

Copy `.env.example` to `.env.local` and fill in:

```bash
NEXT_PUBLIC_SITE_URL=http://localhost:3000
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
OPENAI_API_KEY=
OPENAI_MODEL=gpt-4.1-mini
DEV_SEED_USER_ID=
```

## Supabase setup

1. Create a new Supabase project.
2. Enable email/password authentication.
3. Run the SQL migration in `db/migrations/20260402163000_solace_init.sql`.
4. Create at least one user account through the app or Supabase Auth.
5. For admin access, update that user’s `profiles.role` to `admin`.

## Local development

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Seed development data

The seed script expects an existing Auth user ID in `DEV_SEED_USER_ID`.

```bash
npm run seed
```

The script will:

- upsert a profile
- mark onboarding complete
- create a sample onboarding intake
- create daily check-ins
- create a support session and messages
- create action plans
- create a coach booking request
- create a weekly reflection
- create one sample risk flag

## AI integration

The AI guide uses the OpenAI Responses API through `lib/ai/service.ts`.

Structured fields returned:

- `reflection`
- `phase`
- `current_scale`
- `target_state`
- `identified_strengths`
- `exceptions`
- `next_steps`
- `risk_level`
- `show_crisis_screen`

The chat route performs:

1. input validation
2. user auth check
3. rate limiting
4. session/message persistence
5. local high-risk screening
6. structured AI response generation
7. action-plan creation
8. risk flag creation and crisis redirect

The AI guide must behave as a `Solution-Focused Emotional Support Guide`:

- future-oriented
- goal-directed
- strengths-based
- one question at a time
- never diagnostic
- never medication-oriented
- crisis-aware with mandatory interruption rules

The expected structured output shape is:

```json
{
  "reflection": "string",
  "phase": "entry|clarify|miracle|scaling|exception|next_step|crisis",
  "current_scale": 0,
  "target_state": "string",
  "identified_strengths": ["string"],
  "exceptions": ["string"],
  "next_steps": ["string"],
  "risk_level": "low|moderate|high|crisis",
  "show_crisis_screen": true
}
```

## Rollout order

Sprint 1:

- Auth
- DB schema
- Onboarding
- Dashboard

Sprint 2:

- AI chat
- Structured Outputs
- Action plan persistence

Sprint 3:

- Daily check-in
- Weekly review
- Risk flags

Sprint 4:

- Coach booking
- Admin dashboard
- Crisis flow polish

## Security notes

- OpenAI and Supabase service keys remain server-side only
- RLS is enabled for all user-owned tables
- `risk_flags` writes are server-side only
- Admin updates are verified server-side before service-role writes
- Chat rate limiting is enforced on recent user message volume

## Non-negotiable production rules

These are hard requirements for the product and codebase:

- Do not output diagnosis conclusions
- Do not output medication advice
- Do not refer to the AI as a therapist
- If `risk_level = crisis`, the frontend must interrupt normal chat immediately
- `risk_flags` must be queryable in the admin backend
- All user data must be protected by RLS
- `OPENAI_API_KEY` must only be used on the server
- Chat endpoints must be rate-limited

## Important product note

SOLACE is designed for emotional support and solution-focused reflection. It is not emergency care, diagnosis, treatment, or medication guidance.
