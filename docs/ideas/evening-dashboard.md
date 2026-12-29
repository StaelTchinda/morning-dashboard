# Evening Shutdown Dashboard

## Problem Statement
**How might we help a solo person at their bedroom desk monitor wrap up the day so tomorrow is prepared, their mind is lighter, and they actually go to bed on time?**

## Context (from ideation)
- **Audience:** Just me (personal dashboard).
- **Success looks like:** Ready for tomorrow + wind down / relax + fall asleep on time.
- **Where/when:** Bedroom office desk monitor (evening, desk-distance).
- **Main pain:** Going to bed too late (also some morning chaos and mental load).
- **Grounding:** Reuse the existing morning dashboard patterns (React + Vite + Tailwind + HSL tokens, card layout, URL-param persistence) and components (`Clock`, `Weather`, `Events`, `Transport`, `RoutineTimer`).

## Recommended Direction
**Two-Phase "Evening Shutdown" (Plan → Wind down).**

A personal desk-monitor dashboard that defaults to **Plan mode** (ready for tomorrow) and switches to **Wind-down mode** (calm + bedtime cue) at a set wind-down time.

- **Plan mode (early evening):** shows a bedtime countdown hero, tomorrow-at-a-glance (first calendar event, morning weather, optional leave-by/first departure), and a small shutdown checklist/brain-dump to close loops quickly.
- **Wind-down mode (near bedtime):** removes planning stimuli and switches to a low-stimulus screen: big countdown to bedtime, current wind-down ritual step (reuse timer pattern), and a calm message. Dim/low-contrast, minimal motion.

This covers all three success outcomes: prep is time-boxed (ready for tomorrow), the UI gets quieter (wind down), and the bedtime target/countdown creates a visible cue (sleep on time).

## Key Assumptions to Validate
- [ ] **A visible bedtime countdown will change behavior** — test manually for 3 nights; track minutes past target bedtime.
- [ ] **The dashboard is visited at a consistent time** — test by making it the desk-monitor browser home/new-tab around wind-down time.
- [ ] **Tomorrow prep can be done in <5 minutes** — cap the checklist so prep doesn't keep you up.
- [ ] **Calendar + transport data are reliable enough** — confirm tomorrow events/stop settings already work in the morning dashboard.
- [ ] **Wind-down visuals feel calming on the bedroom monitor** — validate dim/minimal mode in a dark room.

## MVP Scope
**In:**
- Bedtime target + countdown + wind-down start time (stored in URL/localStorage).
- Two-phase UI (Plan / Wind-down) with manual toggle + auto switch by time.
- Tomorrow card (first calendar event + morning weather summary).
- Shutdown checklist (4-6 items, persisted locally).
- Wind-down routine (reuse `RoutineTimer` pattern with evening steps).

**Out:**
- Notifications/push, auth, cross-device sync, task-manager integrations.
- Auto-learning bedtime, music/Spotify control, smart-home lights.
- News/inbox/social widgets (stimulating; conflicts with sleep goal).
- Heavy customization UI (URL params/config is enough, consistent with current app).

## Not Doing (and Why)
- **No inbox/news/social feed** — stimulating and undermines wind-down/sleep.
- **No full task manager** — a big backlog increases cognitive activation at night; a small "park for tomorrow" capture is enough.
- **No aggressive gamification/streaks** — pressure is counterproductive for sleep; use calm cues.
- **No new backend** — keep the static, local-first simplicity of the existing dashboard.

## Mockup (Plan mode, desk monitor)

```text
┌──────────────────────────────────────────────────────────────────────────────────────┐
│  Tue, Dec 29, 2026                         21:42        ☁ 6°  feels 4°   [theme]   │
│  Good evening, Staël.                      (clock)       rain 20%  wind 9km/h        │
├──────────────────────────────────────────────────────────────────────────────────────┤
│  SLEEP / WIND-DOWN (hero)                                                            │
│  ┌────────────────────────────────────────────────────────────────────────────────┐  │
│  │  Bedtime target: 22:30   🌙  48 min until bed   [====45 min====------]         │  │
│  │  Wind-down starts: 22:00  •  "Screens down in 18 min"   [ Start wind-down ]    │  │
│  │  (when in wind-down mode: screen dims, shows only countdown + next ritual step)│  │
│  └────────────────────────────────────────────────────────────────────────────────┘  │
├───────────────────────────────┬───────────────────────────────┬──────────────────────┤
│  TOMORROW AT A GLANCE         │  SHUTDOWN CHECKLIST           │  WIND-DOWN RITUAL    │
│  ┌───────────────────────────┐│  ┌───────────────────────────┐│  ┌──────────────────┐│
│  │ First event: 09:00        ││  │ [x] Bag packed            ││  │ Now: Tea / tidy  ││
│  │  Team sync (Calendar)     ││  │ [x] Clothes laid out      ││  │ 05:00 remaining  ││
│  │                           ││  │ [ ] Lunch / water ready   ││  │ [Pause] [Skip]   ││
│  │ Morning weather: 3° 🌧 60%││  │ [ ] Phone on charger      ││  │ Next: Read       ││
│  │ Leave by: 08:12 (S1)      ││  │ [ ] Top 3 for tomorrow    ││  │ Then: Lights out ││
│  │ Next departures: 08:05…   ││  │                           ││  └──────────────────┘│
│  └───────────────────────────┘│  │ Park for tomorrow (1 line)││  (reuse RoutineTimer │
│                               │  │ [___________________][+ ] ││   pattern, evening   │
│                               │  └───────────────────────────┘│   steps)             │
├───────────────────────────────┴───────────────────────────────┴──────────────────────┤
│  calm footer: "Nothing else needs to happen tonight."        (optional small verse)  │
└──────────────────────────────────────────────────────────────────────────────────────┘
```

## Mockup (Wind-down mode)

```text
┌──────────────────────────────────────────────────────────────────────────────────────┐
│  22:07                                              dim / low-contrast / no clutter │
│                                                                                      │
│                         🌙  23 min until bed (22:30)                                 │
│                         ───────────────────────────                                  │
│                              Breathe / Read                                          │
│                                 08:12 left                                           │
│                               [ Pause ]  [ Done ]                                    │
│                                                                                      │
│                 "The day is complete. Tomorrow is prepared."  (small, muted)         │
└──────────────────────────────────────────────────────────────────────────────────────┘
```

## Component Mapping (reuse vs new)
- **Reuse as-is:** `Clock`, `Weather`, theme toggle, `Verse` (optional/footer), `Events` (tomorrow filter).
- **Adapt:** `RoutineTimer` → `WindDownRoutine` (evening steps: tidy, hygiene, read, lights out; configurable like `routine`).
- **New (small):** `BedtimeCard` (target bedtime, countdown, wind-down window), `ShutdownChecklist` (4-6 fixed/editable items + localStorage), `TomorrowCard` (first event + leave-by hint using existing transport data), optional `BrainDump` (one-line capture).
- **Drop/de-emphasize:** morning productivity routine; keep transport only as “first departure tomorrow / leave-by”.

## Open Questions
- Should wind-down be **time-based** (auto at e.g. 22:00), **manual** only, or both?
- What are the target times (e.g. wind-down 22:00, bed 22:30)?
- Should “Tomorrow” include **transport/leave-by** (like morning), or just calendar + weather?
- Should the checklist be **fixed** (same nightly items) or editable?
- For the night-time quote/verse: keep Bible verse, switch to calming quotes, or hide it in wind-down mode?
