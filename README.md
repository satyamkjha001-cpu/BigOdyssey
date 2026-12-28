# Big Odyssey

**Learn data structures and algorithms by playing through them.**

Big Odyssey is a pixel art adventure in the browser. You walk through sixteen lands, one for each topic, perform every algorithm by hand, and then write it as real code. The game acts your program out on the full screen, one read at a time, and shows you when it is too slow.

![The treasure map with its sixteen lands](docs/world-map.jpg)

**16 lands · 104 levels · 16 final bosses · 2 mini-games · 2,769 automated tests**

## Your code is the show

Press **Run** and the hero leaps to each element your program reads, in the order it reads them. Pass every test and the treasure chest opens.

![Writing a linear search beside the world it runs in](docs/code.jpg)

| Fast enough | Too slow |
|---|---|
| ![The hero acting out a search](docs/show.jpg) | ![Linear search running out of steps](docs/time-limit.jpg) |

Time is counted in **steps, not seconds**. Each element your code reads costs one step, so the result is the same on every computer. On 1,000,000 sorted tombs, linear search is stopped after opening 1,000. Binary search finishes in 37 steps.

## How a level works

1. **Story**: who needs help, and what stands in the way.
2. **Explore**: walk, run and jump through the data structure before any theory.
3. **Learn**: the idea, a worked example, edge cases and common mistakes.
4. **Interact**: change the data by hand, run the algorithm on it step by step, and predict its next move.
5. **Fill in**: complete a working program. Any answer that makes it run is right.
6. **Code**: write the solution and pass every test. Then the rules change, so your program fails and you have to adapt it.
7. **Boss battle**: play the algorithm, repair sabotaged code, then build the input that beats the boss.

Each level is won with an **item** that stands for its technique. A land's final boss gives you problems without naming the technique, so you have to choose the item that fits.

![Choosing the right technique against the Dark Guardian](docs/final-boss.jpg)

Lands open in order, and some levels need ideas from elsewhere: backtracking stays locked until recursion is cleared. A **practice room** brings back what you slipped on, with new questions each time. It also looks at your code: a failed test or a hint decides what it asks, and it tells you why.

| Pip the owl guides you through every land | Each level has its own boss |
|---|---|
| ![Pip welcoming the hero to Search Desert](docs/arrival.jpg) | ![Some of the level bosses](docs/level-bosses.jpg) |

## How it is built

**Next.js 16 · React 19 · TypeScript · Tailwind CSS 4 · Phaser 4 · Supabase · Vitest**

```mermaid
flowchart LR
  Content["Content<br/>lands, levels, tests"] --> Rules["Rules<br/>judge, locks, mastery"]
  Rules --> Screens["Screens<br/>React"]
  Rules --> Worlds["Moving worlds<br/>Phaser"]
  Screens --> Editor["Code editor"]
  Editor -->|JavaScript| Worker["Web Worker<br/>in the browser"]
  Editor -->|"Python, Java, C++"| Sandbox["macOS sandbox<br/>local only"]
  Worker --> Replay["Replay of every read"]
  Sandbox --> Replay
```

The parts I found most interesting to solve:

- **A judge that counts reads.** The input is wrapped so that every access is recorded. The same recording gives a fair time limit and drives the replay. Wrong answers, time limits, endless loops and errors are told apart and explained.
- **Endless loops can't freeze the game.** JavaScript runs in a Web Worker that is stopped when it takes too long.
- **One task, four languages.** A level is written once. Starter code, input types and the test program for Python, Java and C++ are generated from it, including trees, linked lists, tries and graphs.
- **Questions made on the spot.** Exercises come from running the real algorithm on new data, so there is no answer list to memorise.
- **Rules never depend on drawing.** Locks, judging and scoring are plain TypeScript, so a 3D view could replace the 2D one.
- **Art drawn by code.** The map, lands, bosses, heroes and items come from Python programs in [`scripts/art`](scripts/art).
- **Content is tested like code.** The tests check that quizzes can be solved, that model answers pass in all four languages, and that every boss can be beaten.

## Run it

You need [Node.js](https://nodejs.org) 22 or newer.

```bash
git clone https://github.com/satyamkjha001-cpu/BigOdyssey.git
cd BigOdyssey
npm install
npm run dev
```

Then open http://127.0.0.1:3000. In development every level is open. Published builds unlock them in order.

| Language | Online | On your own computer |
|---|---|---|
| JavaScript | Yes | Any computer |
| Python | No | macOS with `python3` |
| Java | No | macOS with JDK 17 or newer |
| C++ | No | macOS with the Xcode command line tools |

```bash
npm test            # rules, content and all four languages (needs macOS and the tools above)
npm run typecheck
npm run build
```

### Why only JavaScript runs online

Python, Java and C++ programs run on your own machine inside the macOS sandbox: no network, no access to your home folder, and a five-second limit. That is enough for your own code, but not for strangers' code on a shared server, so the runner is switched off in published builds. JavaScript never leaves the player's browser.

## More

- [Changing the game](docs/changing-the-game.md): the folders, how to add levels and bosses, and how to redraw the art
- [Accounts](docs/accounts.md): optional sign-in, so progress follows a player between devices
- [Playtest sheet](docs/playtest.md): how to watch a beginner play

## Next

- An isolated judge server, so every language works online
- A 3D world
