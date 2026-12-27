# Big Odyssey

**Learn data structures and algorithms by playing through them.**

The cartographer Isolde Marr hid her treasure in the last citadel and locked it with fifteen seals. Big Odyssey is the hunt for it: one map of sixteen lands, each with its own story and its own topic to learn. You walk, run and jump through it, perform each algorithm by hand, watch it run, then write it yourself. If your code is too slow, the clock drains and the sand buries your explorer.

![The treasure map](docs/world-map.jpg)

## How it works

| Level | In the game | Example |
|---|---|---|
| Land | A topic, with its own story and seal | Array Kingdom |
| Location | A subtopic | Stone Field |
| Mission | One concept | The Lost Treasure |

Every mission has seven stages, and each one unlocks the next:

1. **Explore**: walk through the world and discover the data.
2. **Learn**: read the idea, then pass a quick test.
3. **Interact**: perform the algorithm yourself, one decision at a time.
4. **Visualise**: watch each step beside the matching line of code.
5. **Fill in**: complete the missing lines, and see why each wrong line fails.
6. **Code**: write the solution.
7. **Boss battle**: solve a new problem with no hints.

Stages earn XP. Missions unlock in order, clearing a land wins its seal and opens the next one, and some missions need concepts from elsewhere. Backtracking, for example, stays locked until recursion is cleared.

![The story that opens Sorting Volcano](docs/story.jpg)

![Performing a traversal by hand](docs/interact.jpg)

## Time limits you can see

Time is counted in **steps, not seconds**. Each element your code reads costs one step, so a result is the same on any computer and in any language. Linear search opens 1,000 of 1,000,000 tombs before it is buried. Binary search finishes in 37 steps.

![Linear search running out of time](docs/time-limit.jpg)

The game tells wrong answers, time limits, endless loops and errors apart, and explains each one.

## What's playable

| Kingdom | Missions | Status |
|---|---|---|
| Array Kingdom | The Lost Treasure, The Tallest Tower, The Stone King (boss) | Playable |
| Search Desert | The Scroll of Halves | Playable |
| The other fourteen lands | Stories written, missions planned on the map | Coming soon |

## Run it

You need [Node.js](https://nodejs.org) 22 or newer.

```bash
npm install
npm run dev
```

Then open http://127.0.0.1:3000.

| Language | Needs | Runs on |
|---|---|---|
| JavaScript | Nothing | Any computer, in the browser |
| Python | `python3` | macOS |
| Java | JDK 17 or newer | macOS |
| C++ | Xcode command line tools | macOS |

### Accounts (optional)

Everyone can play as a guest, with progress saved in the browser. To let players sign in and keep progress on every device, connect a free [Supabase](https://supabase.com) project:

1. Create a project, open **SQL Editor**, paste in [`supabase/schema.sql`](supabase/schema.sql) and run it.
2. In **Authentication > URL Configuration**, set the Site URL to `http://127.0.0.1:3000` and add `http://127.0.0.1:3000/account` to the redirect URLs.
3. Copy `.env.example` to `.env.local` and fill in the project URL and the **publishable** key. Never use the secret key.
4. Restart `npm run dev`.

Supabase's built-in email only reaches members of your own Supabase team, two messages an hour. Connect your own email sender (custom SMTP) before opening accounts to the public.

How progress is kept:

- Each player can read, add and erase only their own rows, enforced by the database.
- Guests can move their progress into an account when they sign in.
- Progress made offline waits in the browser and is sent later.
- Code drafts stay in the browser, not in the account, so people sharing a browser can see them.
- Stages are cleared in the browser, so don't use XP for prizes or a public ranking without checking results on a server.

### Other commands

```bash
npm test            # rules, missions and all four languages
npm run typecheck
npm run build
```

## Safety of the code runner

Python, Java and C++ programs run on your own machine inside the macOS sandbox. They have no network, can't read your home folder, can only write to a temporary folder, and are stopped after five seconds. The runner accepts requests only from the game on this computer and is **switched off in production builds**. Memory isn't strictly limited, so a public site needs an isolated judge server, such as Judge0, instead.

## Project structure

| Path | What it holds |
|---|---|
| `src/game/world` | Lands, stories, missions, locks, XP and step-by-step traces |
| `src/game/judge` | Tasks, languages, step counting and explanations |
| `src/game/rules` | The 1,000-tomb Search Desert game |
| `src/game/view` | Phaser scenes. They only draw the state they are given |
| `src/account` | Sign-in and saved progress |
| `supabase` | The database table and its access rules |
| `src/server` | The sandboxed runner for Python, Java and C++ |
| `src/components` | Pages, stages and controls, in React |

Rules never depend on drawing, so a 3D view can replace the 2D one later.

### Redraw the map

`node scripts/draw-map.mjs <folder>` draws both maps as SVG and updates the places in `src/game/world/map.json`. Convert the drawings to `public/art/map-wide.webp` and `public/art/map-tall.webp`.

### Add a mission

1. Set `built: true` on it in `src/game/world/curriculum.ts`.
2. Add its story, lesson, tasks and boss to `src/game/world/missions.ts`.
3. Run `npm test`. It checks the locks, the quiz, the walkthrough and that the model answers pass.

## Built with

Next.js, React, TypeScript, Tailwind CSS, Phaser, Supabase and Vitest.

## Roadmap

- More missions, starting with Sorting Volcano
- An isolated judge server, so every language works online
- A 3D world
