# Release checklist for an HTML5 game

Copy this into your own notes. Tick as you go. Explanations: [docs/07](../docs/07-release-process.md).
Rules change. Verify against the portal's docs for anything marked (doc).

## Concept
- [ ] The twist, in one sentence: ______________________
- [ ] I checked the portal's catalogue: my game is not a copy of its top 20 in the category
- [ ] Web-first: landscape + mouse first, phone second
- [ ] One mode / one core loop is polished (depth over breadth)

## Players
- [ ] 5 to 10 strangers played, unexplained
- [ ] I know where they got confused and where they quit
- [ ] The first 10 seconds show the hook (no long menu first)

## Build
- [ ] One build per portal (web, poki, crazygames, gd, yandex ...)
- [ ] No test hooks, fake ads, debug overlays, dev buttons, cheats
- [ ] No source maps, art source files, `.env`, logs in the zip
- [ ] Fonts, images and libraries bundled, no outside requests
- [ ] Relative file paths, exact letter case
- [ ] `index.html` at the zip root (zip the contents, not the folder)
- [ ] Size and file count within limits (doc)
- [ ] First load is fast on a slow connection
- [ ] `viewport` meta, `viewport-fit=cover`, `user-select: none`
- [ ] `localStorage` wrapped in try/catch
- [ ] `node tools/release-check/check.mjs --dist <dist> --portal <portal>` has 0 FAIL, and I read the WARNs

## SDK and ads
- [ ] SDK init has a timeout, the game runs if it fails or is blocked
- [ ] Loading finished is sent once the game is playable
- [ ] `gameplayStart` only while really playing (after first input), `gameplayStop` on pause / end / menu / hidden tab
- [ ] No duplicate gameplay events in a row
- [ ] No SDK calls before init finishes
- [ ] Ads only at natural breaks. Never on menu, settings, shop, pause, mid-level
- [ ] No ad in the first minutes (my own rule)
- [ ] No own ad timers on Poki (doc)
- [ ] Game paused and muted for the whole ad, the player's own mute choice restored
- [ ] Ad timeout so the game cannot freeze
- [ ] Rewarded: opt-in only, reward only on completion, hidden if unavailable, a normal Continue button beside it, never required to progress
- [ ] Cloud saves wired where the portal has them (doc)
- [ ] Language follows the portal where required (Yandex) (doc)
- [ ] No outbound links (Yandex forbids them; Poki needs `openExternalLink`) (doc)

## Play the real thing
- [ ] Opened the exact link I will submit, on a fresh browser profile
- [ ] Played 5 minutes on desktop
- [ ] Played on a real phone, portrait and landscape
- [ ] Tried the portal's sizes (Poki: 640x360, 836x470, 1031x580)
- [ ] Console has no red errors
- [ ] Works with an ad blocker on
- [ ] Ad test: paused, silent, resumes correctly
- [ ] Reload keeps progress
- [ ] Safari / second browser checked if the portal cares (CrazyGames: Chrome and Edge must work)

## Assets
- [ ] Thumbnail shows gameplay + hook, readable at 128 px
- [ ] Video opens on the best 3 seconds of real gameplay
- [ ] Screenshots show the core loop
- [ ] Name hints at the gameplay
- [ ] Description is plain and honest
- [ ] Controls explained
- [ ] AI-made art is edited and in one consistent style

## Submit
- [ ] The submitted build is the production build
- [ ] I recorded the date / hash of what I submitted
- [ ] No passwords, keys, game IDs or emails left in the repo
- [ ] If declined: I read the lessons, then improve or move on
