# 4. SDK integration, explained

A portal **SDK** is a small script the portal gives you. Your game talks to it. It lets the portal:

- show ads at the right moments,
- measure how people play,
- give you cloud saves, the player's language, and more.

Without the SDK there is usually no ad money. Some portals (like CrazyGames' Basic Launch) let you publish without it first.

## Official docs (read these, they win over this page)

- Poki: [HTML5 SDK guide](https://developers.poki.com/guide/sdk-html5)
- CrazyGames: [documentation](https://docs.crazygames.com/) (requirements: [intro](https://docs.crazygames.com/requirements/intro/), [ads](https://docs.crazygames.com/requirements/ads/))
- GameDistribution: [SDK implementation wiki](https://github.com/GameDistribution/GD-HTML5/wiki/SDK-Implementation)
- Yandex Games: [requirements](https://yandex.com/dev/games/doc/en/concepts/requirements) (SDK docs are on the same site)

## The six ideas every SDK shares

### 1. Init
Start the SDK as the first thing your game does. **Always continue if it fails.** An ad blocker, a wrong domain or a slow network can make `init()` fail. The game must still run. Poki says it directly: load the game anyway if init fails. Put a **time limit** on init (I use about 5 seconds) so a hanging SDK cannot hang your game.

### 2. Loading finished
Tell the portal the game is playable.

| Portal | Call |
|---|---|
| Poki | `PokiSDK.gameLoadingFinished()` (drives the conversion-to-play metric) |
| CrazyGames | `game.loadingStart()` / `loadingStop()` (optional) |
| Yandex | `LoadingAPI.ready()` (required) |

### 3. Gameplay start and stop
Tell the portal when the player is **actually playing**.

| Portal | Start | Stop |
|---|---|---|
| Poki | `PokiSDK.gameplayStart()` | `PokiSDK.gameplayStop()` |
| CrazyGames | `game.gameplayStart()` | `game.gameplayStop()` |
| Yandex | `GameplayAPI.start()` | `GameplayAPI.stop()` |

Rules I follow:

- **Start** when a level starts, or when the player unpauses. Not on menus. Not during a cutscene. I wait for the player's first input.
- **Stop** on pause, level end, game over, quitting to menu, a hidden tab, settings open.
- **Never send the same event twice in a row.** Keep a flag for what the SDK was last told.
- **Never call anything on the SDK before its init is done.** Remember what you want, then send it after init.
- **Stop gameplay before an ad.** An ad should start from "gameplay stopped".

Poki's own wording: start at level start or unpause; stop at level finish, game over, pause or quitting to menu. CrazyGames: start in a playable state, excluding menus and extra loading.

### 4. Ad breaks (interstitials)
A video ad shown at a **natural pause**: between levels, after a death, on a results screen.

| Portal | Call |
|---|---|
| Poki | `await PokiSDK.commercialBreak(onStart)` |
| CrazyGames | `ad.requestAd('midgame', { adStarted, adFinished, adError })` |
| GameDistribution | `gdsdk.showAd()` from a click/touch handler |
| Yandex | `adv.showFullscreenAdv({ callbacks })` |

Important facts from the docs:

- **Poki** decides itself whether a break shows an ad, so asking often is fine. Call it before each `gameplayStart()` when the player wants to keep playing. Do **not** add your own ad timers.
- **CrazyGames** limits midgame ads to at most one every 3 minutes. Requests that come too early are ignored with no impact on the player.
- **GameDistribution** says you can call `showAd()` as often as you like because the SDK regulates frequency. Show ads only on user input and only outside gameplay.
- Keep your **own** limit on portals that do not pace ads. My rule on those: no ad at the first between-levels moment, and at least 90 seconds between ads. (That is my own design choice, not a portal rule.)

### 5. Rewarded ads
The **player chooses** to watch a video for a reward (an extra life, a bonus).

| Portal | Call |
|---|---|
| Poki | `await PokiSDK.rewardedBreak(onStart)` (resolves true if watched) |
| CrazyGames | `ad.requestAd('rewarded', ...)` |
| Yandex | `adv.showRewardedVideo({ callbacks })` with `onRewarded` |
| GameDistribution | Event `SDK_REWARDED_WATCH_COMPLETE`; needs separate setup in their panel |

Rules:

- Only after an **opt-in button press**. Tell the player an ad will play.
- **Give the reward only if the ad was completed.** On error: no reward, and no freeze.
- If rewarded ads are not available (blocked, not supported), **hide the button**. CrazyGames: do not leave rewarded buttons clickable with no effect.
- The reward must be a **bonus**, not required to progress. See [05](05-ad-placement.md).

### 6. Pause and mute during ads
- Pause game logic and **mute audio** while an ad plays.
- CrazyGames: mute only when the ad **actually starts**, unmute when it finishes. Block progress until `adFinished` or `adError`.
- Poki: mute and disable keyboard input during commercial breaks. Restore both afterward and call `gameplayStart()`. **Do not rely only on the pause callback**; it may not always fire.
- GameDistribution: `SDK_GAME_PAUSE` = pause and mute (the SDK fires it each time a video ad is ready). `SDK_GAME_START` = resume and unmute. Background audio during video ads is prohibited.
- Yandex: sound and gameplay must pause during fullscreen ads, and sound must stop when the game loses focus.

**Remember the player's own mute choice.** If the player had muted the game, do not unmute after the ad. Use a separate "ad mute" flag instead of overwriting the saved setting.

## Saves

Most portals let you use `localStorage` but many also offer cloud saves.

| Portal | Cloud save |
|---|---|
| CrazyGames | Data module (`data.getItem` / `setItem`). Required in Full Launch where progress exists. |
| Yandex | Player data (`getPlayer().getData/setData`). Enable "use cloud save" in the draft. |
| Poki, GameDistribution | Use localStorage. |

Good pattern:

1. Always write to `localStorage` (inside try/catch).
2. Also write to the portal's cloud if it exists.
3. On load, read the portal's cloud first, fall back to local.
4. If both have data, the one that is **further along** wins.

Store **strings** (use `JSON.stringify`). Never let a failed save crash the game.

## Language
Yandex requires automatic language detection through the SDK and translated gameplay text. CrazyGames gives a locale through the SDK's user system info. Elsewhere use `navigator.language`.

## Happy time
CrazyGames has a `happytime()` call for celebrating wins. Optional.

## The adapter pattern (recommended)

Do not sprinkle `PokiSDK.something()` all over your game. Write **one** small object, `platform`, that your game calls. Put each portal's differences in an **adapter**. Benefits:

- one place enforces the rules above (no duplicates, no calls before init, mute during ads);
- a missing SDK does not crash anything;
- you can test with a fake SDK;
- adding a portal means writing one adapter.

A working, copyable example is in [`examples/portal-adapter`](../examples/portal-adapter/README.md). It was boiled down from a wrapper I used for several portals.

## Build one version per portal

Typical approach with a bundler such as Vite: a "mode" per portal.

| Mode | SDK script in `index.html` |
|---|---|
| `web` | none |
| `poki` | Poki SDK |
| `crazygames` | CrazyGames SDK |
| `gd` | GameDistribution SDK (with your own game ID from your panel) |
| `yandex` | `/sdk.js`, which only exists once your game is hosted on Yandex |

Hide developer tools from every portal build. Gate them behind a build-time constant so the bundler removes them. Then run the [checker](../tools/release-check/README.md), which looks for leftovers.

## Testing the SDK

- **Poki:** use the Poki Inspector, then request review. ([guide](https://developers.poki.com/guide/sdk-html5))
- **CrazyGames:** preview your game on the Developer Portal. On localhost the SDK uses demo ads.
- **GameDistribution:** upload and view the pre-roll once in their developer iframe to activate.
- **Always** test with an ad blocker on. The game must still start and play.

## Common mistakes

| Mistake | Fix |
|---|---|
| Calling `gameplayStart` on the title screen | Only when the player is playing |
| Calling `gameplayStart` twice in a row | Track the last sent state |
| Ad requested while gameplay "on" | Stop first, then ad |
| Music keeps playing during an ad | Mute on ad start |
| Player's own mute overwritten after the ad | Separate ad-mute flag |
| Reward given when the ad errored | Reward only on completion |
| Game freezes if an ad callback never comes | Add a timeout (I use 90 s) |
| Game dead when the SDK is blocked | Run without the SDK |
| Test ad overlay in the review build | Submit the exact production build |

Next: [5. Ad placement](05-ad-placement.md)
