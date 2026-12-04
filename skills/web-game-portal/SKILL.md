---
name: web-game-portal
description: Prepare an HTML5/browser game for web game portals (Poki, CrazyGames, GameDistribution, Yandex Games, itch.io). Use when building, auditing or submitting a web game for a portal, wiring a portal SDK (gameplay events, ad breaks, rewarded ads, saves), choosing a portal, or reviewing a build before submission. Covers technical requirements, ad placement rules, common rejection reasons and the web-portal-check release checker.
---

# Shipping a web game to portals

You are helping someone ship an HTML5 game to web game portals. Full guide, with sources: https://github.com/Exizal/web-game-portal-guide. Portals change their rules: when a requirement matters, check the portal's official docs (links below) instead of relying on this file.

## 1. First, check the concept (most rejections are here)
Portals are curated. Technical compliance alone rarely gets a game accepted. Before polishing integration, check:
- **One core mechanic with a real twist,** stated in one sentence. Fifteen shallow modes of known genres read as clones.
- **Web-first:** landscape and mouse first, mobile second. No app-store meta (energy, chests, seasons) and no menu-first start.
- **A hook in the first 10 seconds:** straight into play, with the twist visible.
- **Depth over breadth:** the weakest visible part defines the reviewer's impression.
- **Human-directed art,** not generic AI-glossy assets. Poki explicitly says AI should empower, not shortcut.
- **Real strangers have played it.** Bots tune numbers but can't judge fun. On Poki, aim for 65%+ conversion to play and 5+ minutes average playtime.

If the concept fails these, say so plainly before doing integration work.

## 2. Technical requirements (verify current values in the docs)
- **Small and fast:** a small first download, and the first input within seconds. Lazy-load the rest.
- **No outside requests** except the portal's own SDK: no CDNs, Google Fonts, analytics or outbound links.
- **Relative paths only,** with case-correct filenames: portals serve from subfolders on case-sensitive servers.
- **Display:** works in an iframe, at 16:9 and on mobile; no page scroll; text readable on phones.
- **No debug code:** no dev hooks, `debugger`, test ads or source maps in the submitted build. **Submit exactly what players will get.**

## 3. SDK integration rules
- Initialize the SDK first, then report loading finished once.
- `gameplayStart` only when the player is actually playing. `gameplayStop` on menus, pauses, results, cutscenes and hidden tabs. Never send the same event twice in a row.
- **Ad breaks only at natural pauses:** between levels, on results, after a round. Never during play, a cutscene or the opening minutes. Send `gameplayStop` before every ad.
- **Mute all audio and freeze the game during ads.** Restore the player's own mute setting afterwards.
- Rewarded ads are optional, clearly labelled, and paid only when the ad completes.
- Saves: use the portal's cloud save where offered, with a localStorage fallback. Never let a stale cloud save overwrite newer local progress.
- One build per portal, each with only its own SDK script.

## 4. Before submitting
Run the checker on the built folder (Node 18+, no install):

```
npx web-portal-check ./dist --portal poki
```

`--portal` takes `web`, `poki`, `crazygames`, `gamedistribution` or `yandex`. Use `--json` for machine-readable output. A non-zero exit code means a check failed.

The checker covers the technical side only. Also:
- play the exact submitted build, from the submission link, on a fresh browser profile, on desktop and on a phone;
- make sure the thumbnail shows the gameplay hook and the video opens on real gameplay.

## 5. If declined
Don't argue, and don't resubmit the same build. Either improve substantially (depth, polish, originality) or take the lesson to the next game. Smaller portals and itch.io still accept working games.

## Official sources
- Poki: https://developers.poki.com/guide/sdk-html5, https://developers.poki.com/guide/requirements-quality, https://developers.poki.com/guide/final-review
- CrazyGames: https://docs.crazygames.com/requirements/intro/, https://docs.crazygames.com/requirements/technical/, https://docs.crazygames.com/requirements/ads/
- GameDistribution: https://github.com/GameDistribution/GD-HTML5/wiki/SDK-Implementation
- Yandex Games: https://yandex.com/dev/games/doc/en/concepts/requirements
- itch.io: https://itch.io/docs/creators/html5
