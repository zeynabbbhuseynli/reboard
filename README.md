# Reboard

**Your first morning back, reconstructed.** Reboard is an AI-powered return-to-work platform for the OpenAI Build Week **Work and Productivity** track.

A message summary tells you what a message said. Reboard tells you what changed while you were gone, why it matters to your role, and what to do first.

## What it does and why it matters

Reboard combines email, calendar events, meeting changes, and employee role context into a prioritized return briefing. Returning employees often face hundreds of messages, moved meetings, new policies, and buried decisions. The information is present, but the context connecting it is missing. As product managers, the founders kept asking why returning to work was still a manual reconstruction exercise. They did not start with AI; they started with a real workplace problem.

## Architecture

- Next.js App Router, React, TypeScript, and Tailwind CSS.
- Provider-independent `EmailProvider` and `CalendarProvider` interfaces.
- Demo providers for a reliable flow without authentication; Google read-only provider stubs share the same normalized contract.
- A GPT-5.6 reconstruction step groups cross-source evidence into work storylines.
- A separate GPT-5.6 prioritization step ranks by role impact, deadlines, dependencies, and responsibilities.
- Zod schemas are converted to strict JSON Schema for structured outputs.
- A deterministic fallback keeps the public fixture demo reliable without credentials.

## Setup

```bash
npm install
copy .env.example .env.local
npm run dev
```

Open `http://localhost:3000` or `/demo`.

## Environment variables

```text
OPENAI_API_KEY=
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
GOOGLE_REDIRECT_URI=http://localhost:3000/api/auth/google/callback
SESSION_SECRET=
```

Only `OPENAI_API_KEY` is used in the current AI path. Google variables are reserved for the integration phase.

## Fixture demo

Select **Try the demo**, review the sample Product Manager profile, run reconstruction, expand evidence, ask a grounded question, and generate an editable reply. The fixtures include a reschedule, deadline change, decision, ownership transfer, risk, request, policy update, compliance item, and irrelevant noise across 16 emails and 8 calendar events.

## Google connection

OAuth retrieval is a current limitation. The production path should request only Gmail and Calendar read-only scopes, apply the leave window plus a three-day buffer, normalize results into `Source`, and feed the same pipeline.

## GPT-5.6 and multi-source reasoning

GPT-5.6 is used twice: first to reconstruct storylines across all sources, then separately to prioritize them against the employee’s role. The task cannot be solved well message-by-message: one Atlas change spans an invite, cancellation, reschedule, decision email, follow-up, owner handoff, and deck request.

## How Codex accelerated development

Codex scaffolded provider contracts and API routes; created connected fixtures for reschedules, ownership changes, risks, policy, response needs, and cross-source evidence; implemented strict schemas and a deterministic fallback; built the responsive briefing, evidence viewer, grounded Q&A, and editable reply; and added pipeline tests.

Concrete improvements made during development:

- Reconstruction groups by underlying storyline instead of sender.
- Prioritization is a separate stage so role impact outranks recency and volume.
- The fallback mirrors the AI output contract so the public demo remains stable.

**Founder placeholder:** Add any additional true examples from your own Codex sessions before submission.

## Privacy

Gmail and Calendar access is read-only. Reboard never sends messages or modifies calendar data. Raw content is not persisted beyond the active session; only derived storylines should be stored when necessary. OAuth tokens and API keys stay server-side and secrets are excluded from logs. Drafts require manual review and sending. See `/privacy`.

## Current limitations

- Google OAuth/live retrieval are stubs.
- Q&A and reply generation use deterministic grounded fixture logic in demo mode.
- Persistence, enterprise controls, and Outlook are not implemented.
- `gpt-5.6` must be available to the configured OpenAI project.

## Roadmap

Complete read-only Google ingestion; add GPT-5.6 chat/reply citation validation; add encrypted short-lived sessions; add Outlook and organization terminology; evaluate against human briefings.

## Demo video outline

- 0:00–0:20 context problem
- 0:20–0:40 role and leave dates
- 0:40–1:00 fixture reconstruction
- 1:00–1:40 changes and priorities
- 1:40–2:10 source evidence
- 2:10–2:35 Ask Reboard
- 2:35–2:50 editable draft
- 2:50–3:00 GPT-5.6, Codex, privacy

## Validation

```bash
npm test
npm run lint
npm run typecheck
npm run build
```

## Founders

- **Zeynab Huseynli**, Co-founder and Product Manager — cybersecurity, human behavior, product thinking, and simplifying technically functional but practically confusing systems.
- **Ravan Sharifov**, Co-founder and Product Manager — product management, business analytics, startups, computer engineering, operations, and AI organizations.

