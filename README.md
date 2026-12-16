# StudySprint — Smart Study Planner

A responsive, browser-based study tracker that turns study logs into a rolling seven-day dashboard, a subject-time chart, confidence feedback and timely revision reminders.

## Features

- Add study sessions with a date, subject, positive whole-number minutes and confidence from 1 to 5.
- Validate blank fields, malformed or future dates, invalid minutes and invalid confidence ratings.
- Edit and delete any record; totals, chart, weakest subject, goal progress and alerts update immediately.
- View all saved records newest first, with subject and inclusive date-range filters.
- Set a weekly study-hours goal and follow progress for today plus the previous six days.
- Receive date-aware Science revision reminders and a live target-gap message.
- Keep sessions and the goal in `localStorage`; no login, account, backend or API keys are used.
- Start with fictional sample data that can be edited or deleted.

## Run locally

```sh
bun install
bun run dev
```

## Test

```sh
bun run test
```

## Tools, libraries and app builders used

- **Lovable** — AI app builder and development environment.
- **React 19** and **TypeScript** — application UI and type safety.
- **TanStack Start** and **TanStack Router** — application shell, routing and URL-backed filters.
- **Tailwind CSS 4** and **tw-animate-css** — responsive styling and interface transitions.
- **shadcn/ui**, **Radix UI**, **class-variance-authority**, **clsx** and **tailwind-merge** — accessible dialogs, controls and component variants.
- **Lucide React** — interface icons.
- **Zod** — session, stored-data and goal validation.
- **Sonner** — save, edit and delete confirmations.
- **Vitest**, **Testing Library** and **jsdom** — automated tests.
- **Python Playwright** and **Chromium** — desktop, phone and persistence checks.
- **Bun** and **Vite** — package management, local development and production build tooling.

No AI study coach, external AI API, analytics service, password, API key or other secret is used. All study information remains in the current browser.
