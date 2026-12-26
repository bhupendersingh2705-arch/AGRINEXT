# AGRINEXT — Agricultural Intelligence Assistant for Indian Farmers

AGRINEXT is a desktop-first, responsive web application built with **React, TypeScript, Vite, Tailwind CSS, React Router, Lucide React**, and a prepared **Supabase + Edge Function** backend architecture. It supports both **Hindi (`हिंदी`)** and **English** and closely follows the attached Google Stitch green-and-white visual design system.

---

## 1. Install Dependencies

```bash
npm install
```

*(On Windows PowerShell if script execution is restricted for `npm.ps1`, use `npm.cmd install`.)*

---

## 2. Start the Website

```bash
npm run dev
```

Build and type-check for production:

```bash
npm run typecheck
npm run build
npm run preview
```

---

## 3. Connected Pages & Features

- **Landing / Home (`/`)** — Hero section, How AGRINEXT Helps, 4-step transparent research process, source trust overview (ICAR, Agricultural Universities, KVK, IMD), and Kisan Call Centre (`1800-180-1551`) help strip.
- **Farmer Dashboard (`/dashboard`)** — Welcome banner, prominent Ask AGRINEXT CTA, saved farm summary (crop, stage, location, report count), and recent reports with pilot scenario badge.
- **Farm Profile / Crop Selection (`/profile`)** — Visual crop cards, optional crop stage, quick district presets, and state/district/village fields.
- **Ask AGRINEXT (`/ask`)** — Simple 4-step wizard matching the Stitch design:
  1. Crop selection + optional crop stage + one-click **Pilot Example (Tomato, Jaipur, Flowering)** loader.
  2. Crop-aware symptom buttons + optional **Voice input** (Web Speech API with graceful text fallback) + optional text description.
  3. Optional **Crop photograph upload** with preview and remove action (5 MB image limit).
  4. Optional **Location** (saved profile, manual state/district/village, or skip).
- **Research in Progress (`/research/:id`)** — Friendly 4-step checklist with honest demo-mode transparency (never pretends live web research is running when no research provider is connected).
- **Research Report (`/reports/:id`)** — Structured in the exact safety-first order:
  1. Simple answer / key finding (clearly tagged as AI interpretation / Demo).
  2. What the farmer reported (crop, stage, location, symptoms, optional photo).
  3. Possible explanations with explicit uncertainty.
  4. Evidence and supporting information (distinguishing source-supported facts, AI interpretation, and unverified possibilities).
  5. Sources & references (title, publisher, original URL, publication date, retrieval date — **never invented in demo mode**).
  6. Safe next steps.
  7. Important precautions (no unverified chemical/pesticide dosages).
  8. When to contact an agricultural expert / KVK / Kisan Call Centre (`1800-180-1551`).
  9. Follow-up form and history.
- **My Reports (`/reports`)** — Crop filter pills (`All`, `Tomato`, `Wheat`, `Rice`, `Cotton`), report status, location, date, summary, follow-up preview, and clean empty state.

---

## 4. What Works in Demo Mode (No Credentials Required)

When Supabase environment variables are not set, AGRINEXT automatically runs in **clearly labelled Demo/Guest Mode**:

- All pages, navigation, Hindi/English language switching, validation, photo preview, voice input (where browser-supported), report generation, report viewing, and follow-up updates work locally.
- Demo records are saved only in browser `localStorage` — **not** to a live Supabase account.
- The initial pilot demo scenario is preloaded: **Tomato • Jaipur, Rajasthan • Flowering • Unusual spots on tomato leaves**, alongside Wheat (Ludhiana) and Rice (Karnal) examples.
- **Honesty & Safety Guarantees:** Demo source cards explicitly set `originalUrl: null` and `publishedDate: null` instead of inventing URLs or dates, and never present sample guidance as live verified scientific findings.

---

## 5. Configure Supabase Backend (Optional Live Mode)

1. Copy `.env.example` to `.env.local` and set only public browser keys:
   ```env
   VITE_SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
   VITE_SUPABASE_ANON_KEY=YOUR_PUBLIC_ANON_KEY
   ```
   **Never** put `SUPABASE_SERVICE_ROLE_KEY` or AI provider API keys in `.env.local` or any `VITE_*` variable.
2. Apply all database migrations in order via the Supabase CLI (`supabase db push`) or the Supabase SQL Editor:
   - [`supabase/migrations/001_initial_schema.sql`](supabase/migrations/001_initial_schema.sql) — core tables, RLS, and private `crop-photos` storage bucket
   - [`supabase/migrations/002_triggers_and_status.sql`](supabase/migrations/002_triggers_and_status.sql) — `updated_at` triggers, `handle_new_user()`, `'failed'` status & `error_message`
   - [`supabase/migrations/003_report_sources_demo_insert.sql`](supabase/migrations/003_report_sources_demo_insert.sql) — scoped demo-only `INSERT` policy on `report_sources`
3. Email/password auth is connected in [`src/components/AuthModal.tsx`](src/components/AuthModal.tsx) and [`src/context/AppContext.tsx`](src/context/AppContext.tsx).

---

## 6. Configure Server-Side OpenRouter AI (Phase 3)

All AI requests run **server-side** through the Supabase Edge Function at [`supabase/functions/analyze-crop/index.ts`](supabase/functions/analyze-crop/index.ts) using OpenRouter's OpenAI-compatible API (`https://openrouter.ai/api/v1/chat/completions`). **Never** put `OPENROUTER_API_KEY` in `.env.local` or any `VITE_*` variable. **Scrapingdog is not used.**

Set secrets in Supabase using the CLI (or **Project Settings → Edge Functions → Secrets** in the Supabase Dashboard):

```bash
supabase secrets set OPENROUTER_API_KEY=YOUR_OPENROUTER_API_KEY
supabase secrets set OPENROUTER_MODEL=YOUR_OPENROUTER_MODEL_ID

# Optional hardening / attribution:
supabase secrets set ALLOWED_ORIGIN=https://your-production-domain.example
supabase secrets set OPENROUTER_SITE_URL=https://your-production-domain.example
supabase secrets set OPENROUTER_APP_NAME=AGRINEXT
```

Deploy the Edge Function:

```bash
supabase functions deploy analyze-crop
```

> **Transparency note:** External agricultural research retrieval (live ICAR/University/KVK/IMD web search) is **not** implemented in Phase 3. The Edge Function forbids fabricated URLs, publication dates, and unverified chemical dosages, and saves an honest placeholder row in `report_sources` (`is_demo_reference = true`, `original_url = null`, `published_date = null`).

### What Requires External API Credentials

| Capability | Demo Mode | Requires Credentials |
|---|---|---|
| Full UI, Hindi/English toggle, 4-step wizard | Works locally | No |
| Photo preview & browser voice input | Works locally | No |
| Persistent farmer accounts & cloud DB | Browser `localStorage` only | `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY` |
| Private cloud photo storage | Preview stored locally | Supabase Storage (`crop-photos` bucket) |
| Live AI preliminary guidance (OpenRouter) | Disabled (labelled demo) | `OPENROUTER_API_KEY`, `OPENROUTER_MODEL` (Edge Function secrets) |
| Live ICAR/University/KVK web research | Not implemented yet | Planned for a future phase |
