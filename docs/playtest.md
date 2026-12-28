# Playtest sheet

**What we want to know:** can a beginner get through the first level without help, and can they explain what they learned?

Use one copy of this sheet per person. Three to five people are enough to start.

This is about the first level. The two mini-games have [their own sheet](#the-two-mini-games) at the end, for a separate visit of about 30 minutes.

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

---

# The two mini-games

**What we want to know:** are The Shield Tower and The Last Train fun enough to play again, and do people work out the idea behind each one by themselves?

Nobody but test programs has finished either game yet, so the speed and difficulty are guesses until you've done this.

## Set it up

- Ask the same kind of person as above, but on **another day** than the first level, or ask someone new. After 45 minutes of the first level, people are tired.
- **Use the development version here.** In the real one, a newcomer finds both lands locked.

  ```bash
  npm run dev
  ```

- Open one of these in a **new private window**, so there's no best score yet:
  - The Shield Tower: http://127.0.0.1:3000/kingdoms/stack-fortress/play
  - The Last Train: http://127.0.0.1:3000/kingdoms/queue-city/play
- **Swap the order each time.** Players 1, 3 and 5 start with The Shield Tower, players 2 and 4 with The Last Train. The second game always feels easier.
- If you can, let one or two people play on a phone-sized window.

## Say this first

Use the same words as for the first level, and add:

> "There are two short games. Play each one as long as you like, and stop when you've had enough."

Don't say "stack" or "queue", and don't mention the box that stops the clock. We want to see if they find it.

## While they play (up to 10 minutes for each game)

**Don't suggest another round.** Whether they press *Play again* by themselves is the most honest answer you'll get about fun. After 10 minutes, let them finish the round and move on.

| | The Shield Tower | The Last Train |
|---|---|---|
| Played first or second? | | |
| Seconds until the first sensible move | | |
| Wave reached, round 1 (of 8) | | |
| Score, round 1 | | |
| Pressed *Play again* without being asked? How often? | | |
| Best wave and score | | |
| Turned the clock off? | | |
| Helped (H)? Where? | | |
| Their words | | |

**Watch closely in The Shield Tower**

- [ ] Tries to take a shield from the middle of a tower.
- [ ] Doesn't look at the orders before putting a shield down.
- [ ] Starts to put the shield that is wanted **last** at the bottom. In which wave?
- [ ] Loses hearts by being slow, or by not knowing what to do? Write down which.

**Watch closely in The Last Train**

- [ ] Doesn't notice the bags, or doesn't know what they mean.
- [ ] Always picks the line with the fewest people.
- [ ] Starts to count **bags** instead of people. In which wave?
- [ ] After that, does it stay exciting, or get dull?
- [ ] Taps the wrong line, or can't read the seconds in time.

## Then ask (5 minutes)

1. Which game would you play again? Why?
2. When did you want to stop, and what made you want to?
3. Was either one too fast, too slow or unfair? Where?
4. What trick did you find in each game? What would you tell a friend who is about to play?
5. Some lines of code appeared while you played. Did you notice them? What did they say?

**Now check the learning. Close the games first.**

6. You put 4, then 9, then 2 on a **tower**, and then take two off. Which two, in what order? *(2, then 9)*
7. 4, then 9, then 2 join a **line**, and then two are served. Which two, in what order? *(4, then 9)*
8. You have one tower. The captain will ask for shield 3, then 1, then 2. In what order do you pile them up? *(2 first, then 1, then 3 on top)*
9. In line A, two people have 4 bags and 3 bags. In line B, four people have 1 bag each. Which line do you join, and why? *(B: 4 bags are in front of you, not 7)*
10. Which works like the tower, and which like the line: the Undo button, and a printer with several jobs waiting? *(Undo is the tower: the last thing goes first. The printer is the line: the first job goes first.)*

Question 10 matters most, because the games never mention either one.

## After everyone

| What you see | What to do |
|---|---|
| Two or more people don't know what to do in the first 30 seconds | Rework the start card or the advice in wave 1 |
| Most people lose by wave 2 | Slow down the first waves |
| Most people win on their first try | Make the later waves harder |
| They find the trick and then get bored | Add a twist to the later waves, such as a gate that closes for a while |
| Hardly anyone presses *Play again* | Find out why before building a third game |
| They have fun but miss question 10 | Say more about the idea on the end card, and link it to the level more clearly |
| They get question 10 right but don't have fun | Keep the idea, and work on speed, sounds and rewards |
| One game does clearly better | Build the third one like that one |
