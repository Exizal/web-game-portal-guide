# 7. The release checklist, in order

The short copyable version is [checklists/release-checklist.md](../checklists/release-checklist.md). This page explains the **order** and the **why**.

## Phase 1: Before you build much (concept)

1. Write the twist in one sentence.
2. Look at the portal's catalogue. Are the top 20 in your category similar to your game?
3. Decide: web-first, landscape + mouse first, mobile second.
4. Build a **vertical slice**: about 5 minutes of the best gameplay, polished.

## Phase 2: Test with humans

5. Give the slice to 5 to 10 strangers. Do not explain it. Watch.
6. Write down: when did they get confused, when did they quit, did they ask to play again?
7. Fix the biggest problems. Repeat.
8. Use the portal's own testing tools if you have access (Poki's playtests and fit tests).

## Phase 3: Technical build

9. Make **one build per portal**. See [04](04-sdk-integration.md#build-one-version-per-portal).
10. Remove everything that is not for players: test hooks, debug overlays, fake ads, dev buttons, cheat codes, console logs.
11. Bundle fonts, images, libraries. No outside requests.
12. Use relative paths and exact letter case.
13. Wire the SDK: init, loading finished, gameplay start/stop, ads, mute, saves.
14. Make sure the game runs with the SDK **blocked**.
15. Run the checker:

```
node tools/release-check/check.mjs --dist path/to/your/dist --portal poki
```

Fix every FAIL. Read every WARN.

## Phase 4: Play the real thing

The checker reads files. It cannot judge feel. Do this part by hand.

16. Zip the **contents** of the build folder (index.html must be at the zip root).
17. Upload it where the portal or itch.io hosts it, or serve it from a clean host.
18. Open the **exact link you will submit**. Use a **fresh browser profile** (no cache, no saved data, no extensions).
19. Play the first 5 minutes on desktop.
20. Play on a **real phone**, portrait and landscape.
21. Try the sizes the portal lists (for Poki: 640x360, 836x470, 1031x580).
22. Watch the console for red errors.
23. Turn on an ad blocker. Does the game still start and play?
24. Trigger an ad (use the portal's test mode). Is the game paused and silent? Does it resume correctly?
25. Reload mid-game. Is your progress kept?
26. Check the first 10 seconds. Does a stranger see the hook?

## Phase 5: Submission assets

27. **Thumbnail:** shows the gameplay hook, strong contrast, readable at 128 px.
28. **Video:** opens on the best 3 seconds of real gameplay.
29. **Screenshots:** show the core loop clearly.
30. **Name and description:** the name hints at the gameplay. The description says what you do, in plain words.
31. **Controls:** explained for keyboard, mouse and touch.
32. Check the portal's content rules (age rating, language, no outbound links).

## Phase 6: Submit and wait

33. Submit the production build. Not a test build.
34. Keep a note of the build hash or date, so you know exactly what they reviewed.
35. Wait. Poki says review takes 1 to 2 weeks. Do not spam them.
36. If declined: read [06](06-why-games-get-rejected.md#after-a-decline), improve, or move on.

## Time budget

A realistic plan for a small game: **most of the time goes to Phases 1 and 2**, not the SDK. SDK work is a day or two once you have an adapter.

Next: [8. Building with AI coding agents](08-building-with-ai-agents.md)
