# 3. Technical requirements

This chapter turns the portals' technical rules into plain English. Numbers come from official docs (last checked December 2026). **Docs change. Always check the links.**

Good news: in my experience, the technical side was **not** why I was declined. See [06](06-why-games-get-rejected.md). But a technical problem can still cost you a review.

## The official numbers

| Topic | Poki | CrazyGames | Yandex Games | itch.io |
|---|---|---|---|---|
| **Total size** | Not stated; keep initial download small | 250 MB, 1,500 files | 100 MB uncompressed | 500 MB extracted, 1,000 files, 200 MB per file, paths 240 chars max |
| **Initial download** | Small, use progressive loading | 50 MB max; 20 MB for the mobile homepage | Not stated | n/a |
| **Load time** | Under 10 seconds (their advice) | 20 seconds or less to gameplay (checked by QA for externally loaded files) | "No freezes"; no max stated | n/a |
| **Aspect ratio** | 16:9; 640x360, 836x470 or 1031x580 | Desktop landscape; portrait allowed | Desktop: long side at most 2x short side | Your choice |
| **Mobile** | Cover the full screen, portrait or landscape (both is best); tablets use mobile controls | Support touch if you support mobile; `user-select: none` on body | Fullscreen on mobile; one-hand control on main screen | "Mobile friendly" setting |
| **Outside requests** | Blocked by default. Bundle fonts, assets, libraries. | Use relative paths | No absolute URLs to Yandex servers; no URL-based restrictions | Relative paths only |
| **Outside links** | Use `PokiSDK.openExternalLink(url)`; privacy policy needed | Not stated on the page I read | Mostly forbidden (see below) | Allowed |

Sources: [Poki requirements](https://developers.poki.com/guide/requirements-quality) · [CrazyGames technical requirements](https://docs.crazygames.com/requirements/technical/) · [Yandex requirements](https://yandex.com/dev/games/doc/en/concepts/requirements) · [itch.io HTML5](https://itch.io/docs/creators/html5)

GameDistribution: I found no official size or aspect limits in the SDK wiki. Ask them or check your control panel.

## Size and load time

Reviewers and players both hate waiting. Poki measures **conversion to play (C2P)**: the share of visitors who reach the first `gameplayStart()`. Their target is **65% or more**, and they say low C2P points to file size, load speed and onboarding. ([source](https://developers.poki.com/guide/reading-results))

What to do:

- **Compress images.** Use WebP or well-sized PNG. Do not ship 4K textures for a 640 px game.
- **Compress audio.** Use OGG or MP3 at a sensible bitrate. Music is often the biggest file.
- **Minify and bundle code.** Use your bundler's production mode.
- **Load in stages.** Start the first level with only what it needs. Load the rest while the player plays.
- **Drop dead files.** Source maps, art source files (`.psd`, `.blend`), logs.
- **Measure.** Use the browser's developer tools network tab with throttling set to a slow connection.

The [checker](../tools/release-check/README.md) shows size, the biggest files, and junk files.

## First input and the first minute

- **Do not make people click through menus before they see your game.** Land the player in gameplay fast. My own lesson: I removed a "straight into gameplay" start and put a menu first. Both Poki and CrazyGames favor getting into play quickly. See [06](06-why-games-get-rejected.md).
- **Audio needs a user action.** Browsers block sound until the player clicks, taps or presses a key. Start audio after the first input.
- **iOS audio:** CrazyGames says to resume a suspended `AudioContext` inside a user gesture such as `touchend` or `click`. A visibility-change handler alone is not enough.
- **`gameplayStart` after first input:** CrazyGames says it should fire when the player enters a playable state, excluding menus and extra loading. I only send it after the player's first input.
- The CrazyGames page I read has **no first-input requirement** of its own. This is my good practice, not a portal rule.

## Mobile

- Test on a **real phone**, not only a resized desktop window.
- Do not rely on touch detection to show mobile controls. CrazyGames recommends the SDK's system info instead, because many laptops have touch screens.
- Use `viewport-fit=cover` and respect safe-area insets (`env(safe-area-inset-*)`) so notches do not hide buttons.
- Add `user-select: none` and `-webkit-user-select: none` to the body.
- Block page scrolling and pull-to-refresh with `touch-action` and `overscroll-behavior`.
- Poki says to block default scrolling for space, arrow keys and the mouse wheel.
- Do not make tiny buttons. If you design at 640x360, a 24 px button is tiny on a phone. Reviewers notice small UI. My own game had cells that were too small at 640x360.

## Aspect ratios

Poki: **16:9**, and scale to cover the whole canvas. They list 640x360, 836x470 and 1031x580 as test sizes. Make your game look good at all three and at portrait on phones.

Yandex: on desktop the long side may not exceed twice the short side, and elements must not be cut off during resizing or rotation.

How to cope: design a **safe area** (a 16:9 rectangle that always holds the important stuff). Let backgrounds extend past it.

## No outside requests

Portals often **block** requests to other websites. Poki blocks them by default.

That means no:

- Google Fonts (bundle the font file)
- CDN libraries (bundle them)
- analytics scripts, unless the portal gives you a way
- images hosted somewhere else

The only outside script should be the **portal's own SDK**.

Also use **relative paths** (`assets/hero.png`, not `/assets/hero.png`). Absolute paths break when the game is served from a sub-folder. CrazyGames and itch.io both say absolute paths fail.

Also match **letter case**. `Hero.png` and `hero.png` are the same on Windows and different on most servers. This is one of the most common "works on my PC" bugs.

## No outbound links

- **Yandex Games** forbids links to external websites, stores, third-party games and downloads. Redirecting players away is forbidden. Links may lead only to your games in their catalog via the SDK. Login to third-party services is not allowed. (Rules 8.4.x and 1.2.)
- **Poki:** a button that opens an external link must call `PokiSDK.openExternalLink('URL')`. If your game links out, include an in-game privacy policy UI and a hosted policy URL.
- **CrazyGames:** the page I read does not forbid links outright, but if you collect personal data beyond SDK events you should show a terms/privacy notice.

Safe approach: **no outbound links at all**. Remove "Follow me on social media", "Rate us on the store", "More games" buttons from portal builds.

## Saves

- Use `localStorage`, but **wrap it in try/catch**. It can throw in private mode or when blocked in an iframe.
- Portals have cloud saves (CrazyGames data module, Yandex player data). Use them when offered, and mirror to localStorage.
- Yandex requires progress to survive page refreshes and orientation changes, and saved immediately after a user action.

See [04](04-sdk-integration.md#saves).

## Browsers

CrazyGames: must work on Chrome and Edge. Games that work poorly on Safari are disabled there. Must run smoothly on a 4 GB RAM device for Chromebooks. Test in at least Chrome and one other browser.

## Other things reviewers see

- **A black "fake ad" overlay is a bug to a reviewer.** Never submit a test build. See [06](06-why-games-get-rejected.md).
- **Console errors.** Open the console while you play. Fix red errors.
- **WebGL context loss.** Phones and tab switches can lose the graphics context. If you use WebGL, make sure the game recovers instead of showing a black screen.
- **Blocked SDK (ad blocker).** The game must still start. Poki: load the game even if `init()` fails. CrazyGames: players with ad blockers must still play.

Next: [4. SDK integration](04-sdk-integration.md)
