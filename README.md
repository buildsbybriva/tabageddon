# TABAGEDDON

**Your brain. Your rules. Your chaos.** TABAGEDDON is a local browser arcade game about divided attention, student deadlines, and the choices hiding under a pile of notifications.

## The experience

A round begins as a survival game: complete tasks, decide what to defer, ignore distractions, manage energy, and keep deadline pressure down. As decisions accumulate, the local Chaos Engine measures the session and adapts the notification rate. Near the midpoint it freezes the clock for a fourth wall choice, then launches **The Overthinker**, whose encounter responds to the player's measured pattern. The final mirror reports actual session counters and offers a practical attention takeaway.

The intent is to make prioritization and context switching visible through play. It is a game reflection, not a psychological or medical assessment.

## How the Chaos Engine works

All metrics are calculated in `src/game.ts` and remain in browser session state. The game stores action count, switches, distractions opened or ignored, important tasks completed, missed priorities, deferrals, breaks, false urgency responses, decision time, and task time. Pattern scores use these counts and ratios to rank the Serial Switcher, Deadline Gambler, Perfectionist, Chaos Collector, Strategic Survivor, and Avoider. The highest score becomes the dominant pattern; the next two positive scores become tendencies.

The classifier runs as the session changes. Its result affects contextual messages, the notification spawn rate and mix, the Overthinker encounter, and the ending copy. The difficulty stays capped and the spawn rate has a bounded range. All counters are session-only and are not sent anywhere.

## AI use

This version does not call Gemini and has no backend endpoint. The local rules based classifier is the complete, offline fallback and drives gameplay directly. No API key or external service is needed.

## Stack

- React, TypeScript, Vite
- Lucide icons
- CSS motion with reduced-motion support
- Browser `sessionStorage` for in-session continuity
- Playwright for browser tests

Tailwind and GSAP are not used: the bespoke CSS arcade interface and short, state driven transitions cover the current game without adding runtime dependencies.

## Run locally

```sh
npm install
npm run dev
```

Build with `npm run build` and serve `dist/` on a static host such as Vercel. `vercel.json` configures the SPA fallback.

## Controls

- **Do the thing** completes a task for points while spending its listed time and energy.
- **Defer** keeps the task around and adds pressure.
- **Ignore** removes it; ignoring a genuine priority increases pressure.
- **Switch** costs focus and time. Opening a distraction is also a context switch.
- **Take a break** restores energy and a little focus for 10 seconds.
- **Space** pauses or resumes. Sound can be toggled in the top bar.

The initial tutorial is a brief four line terminal boot sequence. The round starts at 120 seconds. At 72 seconds the timer freezes for the mirror choice and proceeds to the boss encounter.

## Test

```sh
npm test
```

Playwright tests cover the start screen, task decisions and resource changes, pause/resume, the fourth wall choice, boss resolution, report, and restart. The rules run without a Gemini key or network connection.

## Deployment

This is a static client app. Run `npm run build`, then deploy the generated `dist` directory to Vercel or another static host. No secrets or environment variables are required.

## Screenshots

Screenshots can be captured from the running game at desktop and mobile sizes. The app is designed responsively; the game field moves to a taller stacked layout on narrow screens.
