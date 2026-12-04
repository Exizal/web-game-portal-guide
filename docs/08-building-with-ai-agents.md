# 8. Building games with AI coding agents

I built several browser games with AI coding agents (tools that read your project, edit files and run commands). They made me fast. They also helped me make a game that two portals declined. This chapter is what worked, what did not, and how to check an agent's work.

This is **my experience**, not a study. Your results may differ.

## What worked

| Area | Why it worked |
|---|---|
| **Boilerplate and glue code** | Build modes, SDK adapters, save layers, language files. Clear, well-defined, easy to check. |
| **Unit tests for pure logic** | The ad rate limiter, the save merge logic, the mode selector. Small functions with clear inputs and outputs. |
| **Release scripts** | A checker that reads the built folder and fails on test hooks, outside URLs and size. Boring work that agents do well. |
| **Content at volume** | Levels, translations, level generators. Good for filling a game that is already fun. |
| **Refactors with tests** | Safe when a test suite tells you if something broke. |
| **Bots that play the game** | Useful to find crashes and unwinnable levels, and to tune numbers. |

## What did not work

| Problem | What happened |
|---|---|
| **Speed became the goal.** | I built 15 puzzle modes in about a week. Breadth, not depth. A portal reads that as a prototype. |
| **No taste.** | An agent does not know your game is boring. Bots said the balance was fine. Humans said otherwise. |
| **Generic art.** | AI-generated art can be consistent and still look generic. Portals say AI assets should be heavily edited. See [06](06-why-games-get-rejected.md). |
| **Drawing visuals in code.** | In one prototype, art made by code (shapes drawn in JavaScript) looked clearly "AI-made" to me, and I rejected it. I switched to curated art packs with clear licenses. |
| **Many parallel agents.** | More output, less review. Nobody understood the whole game. |
| **"Done" without proof.** | Agents say a task is complete. Check. |
| **Test builds submitted.** | My review build contained a fake ad overlay. An agent made that build for testing, and I forgot to switch it. The human process failed, not the agent, but speed hides this kind of mistake. |
| **Desktop first, then retrofit.** | The agent did what I asked: a mobile app, then a web port. I should have asked for web-first. |

## The big lesson: you still have to be the game designer

Agents can build what you describe. They cannot tell you if what you describe is good.

Your job:

- **Pick the idea.** One core mechanic with a twist.
- **Play every build.** Yourself. On a phone too.
- **Own the art direction.** One style guide. Edit and curate what the AI makes.
- **Show strangers.** Real players, not bots.
- **Say no.** Fewer modes, fewer systems, fewer screens.

## How to verify an agent's work

Do not trust. Check.

### 1. Make it prove things with tests
- For logic, ask for tests first, then code. "Write a failing test for this bug, then make it pass."
- Run the tests **yourself**. Read the names of the tests, not only the "passed" line.
- Check a test can fail. Break the code on purpose and see the test go red.

### 2. Build and run the real thing
- Build each portal version and **open it in a browser**. Not just `npm run dev`.
- Look at the console.
- Run the [release checker](../tools/release-check/README.md) on each build. Better: make it part of your release command so it cannot be skipped.

### 3. Read the diff
- Look at what changed. Did it touch files you did not expect?
- Be suspicious of: new dependencies, changed config, deleted tests, "temporary" code, hard-coded values, `// TODO`.

### 4. Search for leftovers
- Search the built files for words such as `debug`, `test`, `fake`, `localhost`, `console.log`.
- The checker does this for a set of words. Add your own with `--forbid`.

### 5. Play it like a stranger
- Fresh browser profile. No cache.
- Do not use your knowledge of the game. Is the first minute clear?
- Try to break it: resize, rotate, switch tabs mid-ad, block the SDK, reload mid-level.

### 6. Keep your own notes
- Write decisions and lessons in a file in the repo (I keep a handoff file and a lessons file). An agent forgets between sessions. A written file does not.
- Tell agents to read it first.

## Rules I would follow next time

1. **One agent at a time on one clear task**, and review before the next one.
2. **Write the brief.** Goal, what "done" means, what not to touch.
3. **Use cheap models and scripts for bulk work**, strong ones for design and review. (Cost matters when you are solo.)
4. **Version control with small commits.** Easy to undo.
5. **Never give an agent your portal accounts, passwords or tokens.** Do the submission yourself.
6. **Do not put secrets in the repo.** Use a `.gitignore` for `.env` files and keys. This repo has an example.
7. **Do not commit portal-specific IDs and keys** (like a game ID) to a public repo unless you are sure they are safe to share.
8. **Be honest about AI use.** Portals care about craft. Poki's guidance is that AI should empower you, not stand in for your own ideas.

## A good division of labor

| You | The agent |
|---|---|
| Idea and twist | Boilerplate, adapters, build scripts |
| Feel: is it fun, is it clear | Tests for pure logic |
| Art direction and final art | First-pass art, resizing, converting |
| Playing builds | Bots that find crashes |
| Playtests with strangers | Analysis scripts and summaries |
| Submitting to portals | Preparing the zip, running the checker |

You are now ready. Go back to the [checklist](../checklists/release-checklist.md) and good luck.
