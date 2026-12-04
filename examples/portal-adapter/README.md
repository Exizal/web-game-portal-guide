# Portal adapter example

A small SDK wrapper in plain JavaScript (ES modules, no build step, no packages).

| File | What it is |
|---|---|
| `platform.js` | One adapter per portal (Poki, CrazyGames, Yandex, GameDistribution, none) and a `createPlatform()` wrapper that enforces the shared rules. |
| `demo.mjs` | Runs the wrapper against a fake Poki SDK in Node and checks the order of events. |
| `package.json` | Only says `"type": "module"` so Node loads the files as modules. |

Run the demo (Node 18 or newer):

```
node examples/portal-adapter/demo.mjs
```

## Use in your game

```js
import { createPlatform, pokiAdapter } from './platform.js'

const platform = createPlatform(pokiAdapter, {
  onAdStart: () => { pauseGame(); muteForAd() },
  onAdEnd: () => { unmuteAfterAd() },
})

await platform.init()          // never throws
// ... load assets ...
platform.loadingFinished()
platform.gameplayStart()       // when the player is really playing
platform.gameplayStop()        // pause, level end, menu
await platform.interstitial()  // at a natural break
if (await platform.rewarded()) giveReward()
```

Pick the adapter at build time (one build per portal), for example from a Vite mode.

## What the wrapper does for you

- Never lets the SDK crash the game (missing, blocked, slow).
- Holds back calls until `init()` has finished, then sends the wanted state once.
- Never sends the same `gameplayStart` or `gameplayStop` twice in a row.
- Stops gameplay before every ad, and runs your pause and mute hooks only when an ad really starts.
- Times ads out after 90 seconds so a lost callback cannot freeze the game.

## What it does not do

- It has no ad rate limiter. On portals that do not pace ads, add your own (see [docs/05](../../docs/05-ad-placement.md)).
- GameDistribution: its ads report through events (`SDK_GAME_PAUSE`, `SDK_GAME_START`). The adapter here only covers ads the game asks for. See the [SDK wiki](https://github.com/GameDistribution/GD-HTML5/wiki/SDK-Implementation) for the event wiring, and for a pre-roll the SDK shows on its own.
- Cloud saves are not included. See [docs/04](../../docs/04-sdk-integration.md#saves).
- It was written against the public docs and not re-tested against each live SDK for this guide. Check each portal's current docs, and use the portal's test tools.

License: MIT ([LICENSE-CODE](../../LICENSE-CODE)).
