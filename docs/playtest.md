# Playtest sheet

**What we want to know:** can a beginner get through the first level without help, and can they explain what they learned?

Use one copy of this sheet per person. Three to five people are enough to start.

## Who to ask

- They can write a simple loop and an `if` in JavaScript. The game doesn't teach that part.
- They haven't studied algorithms or data structures.
- They haven't seen the game before, and nobody has told them how it works.

## Before they arrive

1. Start the version real players get. `npm run dev` has every level unlocked, so don't use it here.

   ```bash
   npm run build
   ```

   ```bash
   npm start -- -p 3001
   ```

2. Open http://localhost:3001 in a **new private window**, so they start with no progress. Use a new one for each person.
3. Only JavaScript runs in this version. If they pick another language, tell them so and note it.
4. Have this sheet, a pen and a clock ready. Record the screen only if they agree.

## Say this first

> "I'm testing the game, not you. If something is confusing, that's the game's fault, and it's exactly what I need to see. Please think out loud: tell me what you're looking at and what you expect to happen. I won't answer questions while you play, but I'll write them down and we'll talk at the end. You can stop whenever you like."

## While they play (stop after 45 minutes)

Say only: **"Please start playing."** They should reach *The Lost Treasure* by themselves. If they finish it, let them go on to *The Tallest Tower*.

- **Don't help, point or explain.** If they ask, say: "What would you try?"
- If they're stuck in the same place for 3 minutes, give the smallest nudge you can and mark it **H** for helped.
- Write what they **do and say**, not what you think it means.

| Stage | Start time | Stuck or helped (H)? Where? | Their words |
|---|---|---|---|
| Choosing a hero and finding the first level | | | |
| Story | | | |
| Explore | | | |
| Learn | | | |
| Interact | | | |
| Fill in | | | |
| Code | | | |
| Boss battle | | | |

**Watch closely for these**

- [ ] Skips the story or Pip's advice without reading. Where?
- [ ] Mixes up the index and the value.
- [ ] Doesn't know what to press next.
- [ ] Gets a wrong answer and can't say why. What did the screen tell them?
- [ ] Uses hints. How many? Did each one help?
- [ ] Looks bored, or says "again?"
- [ ] Smiles, laughs or leans in. What caused it?

## Then ask (10 minutes)

Let silences run. Don't defend the game.

1. What was that game about? What were you trying to do?
2. What was the most confusing moment?
3. What was the best moment?
4. When your code ran on the big screen, what was it showing you?
5. Was anything too slow, too long or repeated?
6. If I weren't here, when would you have stopped?

**Now check the learning. Close the game first.**

7. In your own words, how do you find a number in a row that isn't in order?
8. In `[14, 8, 31, 5]`, what is at index 2? *(31)*
9. A row of 100 numbers is in no order. How many might you have to check? *(all 100)*
10. On paper: write a function that returns the index of the first **negative** number, or -1. *(One pass: return `i` at the first match, and -1 after the loop.)*

Question 10 matters most. It needs the same idea with a new condition, so copying the level's code isn't enough.

## One week later

Ask questions 7 and 10 again by message. If they've forgotten, the game needs reviews.

## After each person (5 minutes, while it's fresh)

- Reached: ______________  Minutes played: ______  Times helped: ______
- Solved question 10?  yes / partly / no
- The three biggest problems, worst first:
  1.
  2.
  3.

## After everyone

List each problem and how many people had it.

| What you see | What to do |
|---|---|
| Two or more people stuck in the same place | Fix it before adding anything new |
| They finish but can't do question 10 | The level entertains without teaching: rework Learn and Fill in |
| They can do it today but not in a week | Add reviews of old levels |
| They stop early and say it's too long | Shorten the stages before Code |
| One person had the problem | Note it and wait to see if it happens again |

Don't put anyone's real name in this folder: the repository is public. Use "Player 1", "Player 2" and so on.
