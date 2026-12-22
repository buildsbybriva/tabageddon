# TABAGEDDON — Too Many Tabs Open

TABAGEDDON is a browser-playable 3D arcade game about a student trying to work in a room full of deadlines, buzzing devices, and unfinished tasks. Move through a procedural low-poly bedroom, choose what to handle, and see how your decisions shape the encounter and final report.

## The experience

A round begins in the bedroom. Use **WASD** or arrow keys to walk, **Shift** to run, and **E** near an object to interact. Drag the mouse to orbit the camera. Handle work at the desk and books, check the phone, and take a coffee break. Notifications pile up around the room. Near the midpoint the clock freezes for a fourth-wall choice, then **The Overthinker** appears. The boss encounter and final report respond to recorded session decisions. Pause with **Escape**.

The intent is to make prioritization and context switching visible through play. It is a game reflection, not a psychological or medical assessment.

## How the Chaos Engine works

All metrics are calculated in `src/game.ts` and remain in browser session state. The game stores action count, switches, distractions opened or ignored, important tasks completed, missed priorities, deferrals, breaks, false urgency responses, decision time, and task time. Pattern scores use these counts and ratios to rank the Serial Switcher, Deadline Gambler, Perfectionist, Chaos Collector, Strategic Survivor, and Avoider. The highest score becomes the dominant pattern; the next two positive scores become tendencies.

The classifier runs as the session changes. Its result affects contextual messages, notification spawn rate and mix, the Overthinker encounter, and ending copy. The difficulty stays capped and spawn rate has a bounded range. All counters are session-only and are not sent anywhere. These are deterministic game rules, not an LLM.

## AI use

There is no LLM integration, Gemini call, or backend endpoint. The local rules-based classifier is the game logic and drives gameplay directly. No API key or external service is needed.

## Stack

- React, TypeScript, Vite
- Three.js, React Three Fiber, and Drei for the procedural 3D room
- Custom CSS HUD and reduced-motion support
- Web Audio API synthesized ambience and cues (toggleable)
- Browser `sessionStorage` for in-session continuity
- Playwright for browser tests

The character and room props are procedural geometry; the project does not download external models or textures. No component library is used for the game UI.

## Run locally

```sh
npm install
npm run dev
```

Build with `npm run build` and serve `dist/` on a static host such as Vercel. `vercel.json` configures the SPA fallback.

## Controls

- **WASD / arrow keys** move; **Shift** runs.
- **E** interacts with a nearby desk, phone, books, coffee, or clock.
- **Escape** pauses or resumes. Sound can be toggled from the start screen.

The start screen includes the controls. Each round has a 120 second clock. At 72 seconds the timer freezes for the mirror choice and proceeds to the boss encounter.

## Test

```sh
npm test
```

Playwright tests cover desktop and mobile layouts, starting, movement, object interactions, sound settings, score updates, the fourth-wall choice, boss resolution, report, restart, and repeated rounds.

## Deployment

This is a static client app. Run `npm run build`, then deploy the generated `dist` directory to Vercel or another static host. No secrets or environment variables are required.

## Screenshots

Screenshots can be captured from the running game at desktop and mobile sizes. The app is designed responsively; the game field moves to a taller stacked layout on narrow screens.
