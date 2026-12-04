# Web Game Portal Guide

A beginner-friendly guide to shipping an **HTML5 game** to web game portals: Poki, CrazyGames, GameDistribution, Yandex Games, plus itch.io and your own hosting.

It comes with a free, dependency-free **release checker** and a small **portal SDK adapter** you can copy.

## Who this is for

- Solo developers and small teams who built a browser game and wonder "now what?"
- Beginners. No portal knowledge needed. Short sentences, plain English.
- People who build with **AI coding agents** (Claude Code, Codex, Cursor and similar). There is a whole chapter for you, because the same speed that helps you also creates traps.

## Where this comes from (please read)

I (GitHub: Exizal) built several browser games, most of them with AI coding agents. I submitted one of them, **Lumi Lights** (a puzzle collection), to **Poki** and **CrazyGames**. **Both declined it.** Neither gave detailed reasons, so I wrote down what the portals publish about how they judge games, and an honest look at what I did wrong. That report is the heart of this guide: see [docs/06](docs/06-why-games-get-rejected.md).

What this guide is **not**:

- It is **not** affiliated with, endorsed by, or written by any portal.
- It is **not** a promise that following it gets you accepted. Portals are curated. Quality and originality decide.
- It is **not** the source of truth for requirements. Portals change their rules. Every technical claim links to the official docs I read (last checked **December 2026**). Where the docs were unclear or I could not confirm something, the text says so.

If something is out of date or wrong, please open an issue. See [CONTRIBUTING.md](CONTRIBUTING.md).

## What is inside

| Read this | What you learn |
|---|---|
| [docs/01 How web portals work](docs/01-how-portals-work.md) | Revenue share, exclusivity, review, the stages from upload to release |
| [docs/02 Picking a portal](docs/02-picking-a-portal.md) | A comparison table and a simple way to choose |
| [docs/03 Technical requirements](docs/03-technical-requirements.md) | Size, load time, first input, mobile, aspect ratios, outside requests, links |
| [docs/04 SDK integration](docs/04-sdk-integration.md) | Lifecycle events, `gameplayStart/Stop`, ad breaks, rewarded ads, muting, saves |
| [docs/05 Ad placement](docs/05-ad-placement.md) | Where ads go, where they never go, good practice |
| [docs/06 Why games get rejected](docs/06-why-games-get-rejected.md) | The real lessons, generalized |
| [docs/07 Release checklist](docs/07-release-process.md) | The order of work before you press "submit" |
| [docs/08 Building with AI agents](docs/08-building-with-ai-agents.md) | What worked, what did not, how to verify |
| [checklists/release-checklist.md](checklists/release-checklist.md) | One printable, copyable checklist |
| [tools/release-check](tools/release-check/README.md) | The checker for your built game folder: `npx web-portal-check` |
| [packages/web-portal-check](packages/web-portal-check/README.md) | The npm package behind the checker |
| [examples/portal-adapter](examples/portal-adapter/README.md) | A tiny multi-portal SDK wrapper in plain JavaScript |

## How to use it

1. New to all this? Read docs 01, 02, then 06. Then build.
2. About to submit? Use the [checklist](checklists/release-checklist.md) and run the [checker](tools/release-check/README.md) on your build.
3. Adding an SDK? Read 04 and 05, and copy the [adapter](examples/portal-adapter/platform.js).
4. Building with AI agents? Read 08 before you start, not after. Using Claude Code? Copy [skills/web-game-portal](skills/web-game-portal/SKILL.md) into your project's `.claude/skills/` folder.

Quick start for the checker (Node 18 or newer):

```
npx web-portal-check ./dist --portal poki
```

Or, from a clone of this repo, nothing to install:

```
node tools/release-check/check.mjs --dist examples/sample-dist --portal web
```

## Repository structure

| Folder | Purpose |
|---|---|
| `docs/` | The numbered guides, in reading order, and [MAINTAINING.md](docs/MAINTAINING.md) (how to publish the checker). |
| `checklists/` | The printable release checklist. |
| `packages/web-portal-check/` | The release checker as an npm package (`web-portal-check`), with tests. |
| `tools/release-check/` | The checker's README, and a small wrapper so the old command still works. |
| `examples/portal-adapter/` | A small SDK adapter for Poki, CrazyGames, Yandex and GameDistribution, with a runnable demo. |
| `examples/sample-dist/` | A tiny built game used to try the checker. |
| `skills/web-game-portal/` | A Claude Code skill: drop it into `.claude/skills/` and Claude knows these portal rules while it builds your game. |
| `.github/workflows/` | CI: runs the checker's tests on Node 18, 20 and 22. |
| `.github/ISSUE_TEMPLATE/` | Issue forms: "portal requirement changed" and "share your experience". |

Root files: `README.md`, `CONTRIBUTING.md`, `LICENSE`, `LICENSE-CODE`, `.gitignore`.

## License

Docs: [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Code in `packages/`, `tools/` and `examples/`: MIT. Details in [LICENSE](LICENSE).
