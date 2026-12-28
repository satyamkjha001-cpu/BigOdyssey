# Changing the game

Where everything lives, and how to add to it. For what the game is and how to run it, see the [README](../README.md).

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
| The task with changed rules in a level | `twist` in its file in `src/content/missions/`. Each one needs a slow, simple answer in `src/game/judge/test-slow.ts` to check it against |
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

## The screen follows the story

No stage uses one fixed layout. A story fills the screen, one line at a time, while the camera flies to the place. The code editor stays hidden until the story needs it, and then opens as something in that land: a codex in the desert, a war table in the fortress, a terminal in the harbour. When code runs, the editor makes way for the action. After a failed test it comes back with the reason beside it, and after a win the land gets the screen.

The editor can stand beside the world, along the bottom, float, lie open like a book or fill the screen. Drag its edge or use the arrow keys to resize it. The game remembers your choice, and **Look up** puts the editor away without losing your code. In front of a boss it never covers the fighters. In **Interact**, the space bar plays, the arrow keys step, and F fills the screen.
