# Big Odyssey

**Learn data structures and algorithms by playing through them.**

The cartographer Isolde Marr hid her treasure in the last citadel and locked it with fifteen seals. Big Odyssey is the hunt for it: one map of sixteen lands, each with its own story and its own topic to learn. You choose one of two heroes, Kael the crystal blade or Nyra the star mage, then walk, run and jump through it, perform each algorithm by hand, watch it run, then write it yourself. Your code is acted out on the full screen: get it right and the treasure chest opens, but if it is too slow the clock drains and the sand buries your hero.

![The treasure map](docs/world-map.jpg)

Tap any land to see what it teaches, how far you are and what unlocks it.

## How it works

| Level | In the game | Example |
|---|---|---|
| Land | A topic, with its own story and seal | Array Kingdom |
| Level | One concept, at its own place on the land's map | The Lost Treasure |
| Final boss | Everything the land taught, in one battle | The Stone King |

Every land is an animated map of its own. The levels are places along one road: hover over a place to see its concept, difficulty and XP, and click it to walk there and read its briefing. Finished places light up and raise a flag. **Reduce effects** in the menu stops the moving water, particles and camera flights, and the same levels are also there as a list.

Every level follows the same road, with its own story, data, visualizer, code task and boss:

1. **Story**: who needs help, why, and what stands in the way.
2. **Explore**: look around in the level's structure and find three things before any theory.
3. **Learn**: the idea, when to use it, a worked example, the plan line by line, edge cases and common mistakes.
4. **Interact**: take the structure in your hands first. Change, add, move or remove its pieces, and see at once what the algorithm makes of it. Then run it on **your own data**: play, pause, step forward or back, and predict where it looks next.
5. **Fill in**: put the missing pieces back into a working program. Anything that makes it run is right.
6. **Code**: write the solution, try the examples, then submit it against every test. In Array Kingdom and Search Desert the rules then change, and the program has to change with them.
7. **Boss battle**: play the algorithm by hand, repair the code the boss has spoiled, then build the input that beats it.

Before you get the level's item, you prove that you understand. The questions are made on the spot by running the real algorithm on new data: what comes next, what comes out, what happens in edge cases, which input means more work. The game remembers how you did in each skill. After a slip you get an easier question of the same kind, and you are never sent back.

At the end you see what you learned, how your code did, and what to practise. The **practice room** on the treasure map brings back the skills you slipped on, mixed from all the levels you played.

### The screen follows the story

No stage uses one fixed layout. A story fills the screen, one line at a time, while the camera flies to the place. The code editor stays hidden until the story needs it, and then opens as something in that land: a codex in the desert, a war table in the fortress, a terminal in the harbour. When code runs, the editor makes way for the action. After a failed test it comes back with the reason beside it, and after a win the land gets the screen.

The editor can stand beside the world, along the bottom, float, lie open like a book or fill the screen. Drag its edge or use the arrow keys to resize it. The game remembers your choice, and **Look up** puts the editor away without losing your code. In front of a boss it never covers the fighters. In **Interact**, the space bar plays, the arrow keys step, and F fills the screen.

![Some of the bosses at the end of the levels](docs/level-bosses.jpg)

### The sixteen final bosses

Each land ends in a battle where every blow is an act of understanding:

1. **Understand** the problem behind the boss's defence.
2. **Discover** the algorithm: a film of its real run, one step at a time.
3. **Practise** it on new data, by choosing every next move yourself.
4. **Write the code**. The arena replays the path your code really took and shows where it fails.
5. **Make it better**: compare two ways as the input grows, then face the edge cases.
6. **Victory**: the boss falls, and you see which skills are firm and which level to play again.

A mistake costs nothing. The game explains it, and after a second one it lights up the answer.

Stages earn XP. Missions unlock in order, clearing a land wins its seal and opens the next one, and some missions need concepts from elsewhere. Backtracking, for example, stays locked until recursion is cleared.

![Arriving in Recursion Mountains](docs/story.jpg)

![Performing a traversal by hand](docs/interact.jpg)

## Pip shows you the way

Pip the owl greets you by your hero's name, welcomes you to each land, tells its story, and explains what to do before every stage. Press **Ask Pip** to hear it again, or **Read aloud** to listen instead.

![Pip welcoming the hero to a land](docs/arrival.jpg)

## Items for the final boss

Every level ends with an **item**, and the item is that level's technique as a tool: the Twin Compass moves two pointers, the Halving Blade cuts a sorted row in half. A land's final boss stays hidden until you hold all of its items. Then it raises one ward for each. A ward is a problem without the name of its technique, so you have to see which item fits, and the item then runs its real algorithm on the boss's data.

## The Shield Tower

Stack Fortress has a mini-game, reached from its map. Shields arrive on a cart, Captain Hild calls for them in an order you can see, and only the top of a tower can be touched. Every wave can be cleared without digging, by a player who never covers a shield that is wanted sooner. That is the whole idea of a stack. It can be played without a clock, and it gives no XP, only a best score kept in the browser.

## The Last Train

Queue City has one too. Travellers walk in with bags to check and a train to catch, and one tap sends each of them to a line. A gate serves only whoever is at the front, so the shortest line isn't always the fastest. A player who counts bags can win every wave, and one who counts heads can't. Both games share `src/features/play/GameFrame.tsx`, so a third needs only its rules and its own screen.

## Your code on the big screen

Press **Run** and every test is performed: the hero leaps to each box your code reads, in the order it reads them. The run plays in front of the land the level belongs to.

![The hero acting out a search](docs/show.jpg)

![The celebration after every test passes](docs/victory.jpg)

## Time limits you can see

Time is counted in **steps, not seconds**. Each element your code reads costs one step, so a result is the same on any computer and in any language. Linear search opens 1,000 of 1,000,000 tombs before it is buried. Binary search finishes in 37 steps.

![Linear search running out of time](docs/time-limit.jpg)

The game tells wrong answers, time limits, endless loops and errors apart, and explains each one.

## What's playable

All sixteen lands: 104 levels, sixteen of them final bosses. While developing, every level is open, so you can try any of them. In a production build they unlock in order.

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

```text
src/
  app/          Web addresses. Each file only picks which screen to show
  content/      What the game teaches: change this to change the game
    curriculum.ts   lands, their order, and the missions in them
    missions/       the long missions, and quests/ with the other levels, one file per land
    labs/           one file per land: what to find, the visualizer, the gaps and the guard of every level
    bosses/         one file per final boss: story, film, questions, code and tests
    adventure/      where everything stands on each land's map (made by draw_worlds.py)
    atmosphere.ts   the weather and light of each land
    presentation.ts how each land and level wants to be shown, and what holds its editor
    stories.ts      the tale of each land
    heroes.ts       the heroes to choose from
    guide.ts        everything Pip says
    games.ts        which land has a mini-game
  features/     The screens, one folder each
    map/            the world map and its cards
    land/           a land's story, its adventure map (world/) and the list of levels
    battle/         the final bosses: stages/ and parts/, shared by all sixteen
    lab/            the visualizer, the search, the hands-on workshop, the gaps, the exercises, the level boss and the ending, shared by all 88 levels
    stage/          the controller of the screen, the camera, the editor window and the things that hold it
    mission/        stages/ (one file per stage), show/ (the full-screen code run), parts/ (shared pieces)
    play/           the screens of the mini-games
    practice/       the practice room
    guide/          Pip the owl: speech, voice and what was already told
    hero/           choosing and drawing the hero
    account/        sign-in and saved progress
    shared/         small things used on several screens
  game/         The rules. No drawing here
    judge/          languages, step counting, explaining mistakes
    lessons/        step-by-step walkthroughs, fill-in lines and questions
    labs/           filming an algorithm, checking the player's input, changing it by hand, cutting gaps, making exercises
    battle/         pictures of data, and what a battle says about your skills
    presentation/   what the screen shows at each moment, and what fits on it
    play/           the rules of the mini-games
    progress/       locks, levels, XP and what each player has proven
    search-desert/  the 1,000-tomb game
  scenes/       The moving worlds, drawn with Phaser
    motion.ts       gravity, speed, jump height and solid sizes
    world/          the adventure maps
    battle/         the boss arena
  server/       The sandboxed runner for Python, Java and C++
public/art/     Finished pictures, sorted by where they appear
scripts/art/    The programs that draw those pictures
supabase/       The database table and its access rules
```

Rules never depend on drawing, so a 3D view can replace the 2D one later.

### Where to change things

| To change | Open |
|---|---|
| How the hero moves or jumps | `src/scenes/motion.ts` |
| The words, numbers or tests of a mission | `src/content/missions/` |
| The task with changed rules in a level | `twist` in its file in `src/content/missions/` |
| Whether locks are on while testing | `src/content/testing.ts` |
| What Pip says | `src/content/guide.ts` |
| A land's name, topic or order | `src/content/curriculum.ts` |
| The celebration | `src/features/mission/show/Celebration.tsx` |
| A boss's words, questions or tests | `src/content/bosses/` |
| Which files a land loads in the browser | `src/content/lessons.ts` |
| How long browsers keep the pictures | `next.config.ts` |
| What a level lets you explore, run, fill in or fight | `src/content/labs/` |
| Which exercises are made, and how hard they are | `src/game/labs/drill.ts` |
| What counts as proven, and what the practice room picks | `src/game/progress/mastery.ts` |
| What can be changed by hand | `src/game/labs/shape.ts` |
| Where the editor opens in a land or level, and what holds it | `src/content/presentation.ts` |
| How hard a mini-game is | `src/game/play/` |
| Colours, buttons and sizes | `src/app/globals.css` |
| What grows or stands in a land on the map | `scripts/art/draw_map.py` |

### Redraw the art

All pictures are drawn by Python programs that need numpy and Pillow:

| Command | Draws |
|---|---|
| `python3 scripts/art/draw_map.py` | The world map, lit as a small 3D landscape by `relief.py` |
| `python3 scripts/art/draw_scenes.py` | Story scenes, mission worlds, the lands behind the code run, bosses and the treasure chest |
| `python3 scripts/art/draw_worlds.py [land]` | The adventure maps. `places.py` builds one place for each level |
| `python3 scripts/art/draw_bosses.py` | The final bosses and their moving parts |
| `python3 scripts/art/draw_level_bosses.py [level]` | The boss at the end of each level |
| `python3 scripts/art/draw_heroes.py` | The two heroes |
| `python3 scripts/art/draw_guide.py` | Pip the owl |
| `python3 scripts/art/draw_locals.py [land]` | Whoever asks for help in each land |
| `python3 scripts/art/draw_items.py` | The item of every level |
| `python3 scripts/art/draw_games.py` | The pieces of the mini-games |

### Add a level

1. Add it to its land in `src/content/curriculum.ts` and write it in `src/content/missions/quests/`.
2. Build its place in `scripts/art/places.py`, give it a spot in `draw_worlds.py`, and draw the land again.
3. Write its lab in `src/content/labs/`: the plan, a `film` that runs the real algorithm, and the guard. The screens need no new code.
4. Draw its boss in `scripts/art/draw_level_bosses.py`.
5. Give it an item in `src/content/items.ts` and draw it in `scripts/art/draw_items.py`. No other ward of the land may fit it.
6. Run `npm test`. It checks the questions, the answers, the map, the lab and the art.

A coding task gets a list of whole numbers by default. Set `tree: true` to pass the root of a real tree, `text: true` for a real string, as in `quests/string.ts`, `chain: true` to pass the first node of a real linked list, as in `quests/list.ts`, and `words: true` for strings, as in `quests/tree.ts`. With `words: true` alone, the list holds strings. Add `trie: "build"` for a `TrieNode` class to build with, or `trie: "root"` to pass a trie that is planted already, as in `quests/trie.ts`. With `signs`, a string or a list of strings can hold brackets, commands or digits, as in `quests/stack.ts`. For a graph, `graph: "near"` passes the list of neighbours of each town and `graph: "roads"` a list of pairs, as in `quests/graph.ts`. A function may also give back a node (`gives: "node"`) or a whole list (`gives: "list"`). All four languages follow by themselves.

### Add a final boss

1. Copy a file in `src/content/bosses/` and list it in `index.ts` and in `src/content/lessons.ts`. `run` films the algorithm, and the arena does the rest.
2. Draw the boss in `scripts/art/draw_bosses.py`.
3. Run `npm test`. It checks that the film gives the right answer and that every question can be solved.

### Add a long mission

1. Set `built: true` on it in `src/content/curriculum.ts`.
2. Copy a file in `src/content/missions/`, change its story, lesson, tasks and boss, and list it in `index.ts` and in `src/content/lessons.ts`.
3. Run `npm test`. It checks the locks, the quiz, the walkthrough and that the model answers pass.

## Built with

Next.js, React, TypeScript, Tailwind CSS, Phaser, Supabase and Vitest.

## Roadmap

- An isolated judge server, so every language works online
- A 3D world
