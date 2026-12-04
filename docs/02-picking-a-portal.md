# 2. Picking a portal

There is no best portal. There is a best **next step** for your game.

## The honest first question

**Is your game ready for a curated portal?** If you answer "no" or "not sure" to any of these, start with an open-ish portal or itch.io, and collect real player feedback first.

- Does the game have one clear core idea that is not a copy of a top game in its category?
- Did at least 5 to 10 strangers play it and did they keep playing?
- Does it start in gameplay within seconds, on desktop **and** on a phone?
- Is it polished: art, sound, feel, no bugs in the first 5 minutes?

See [06](06-why-games-get-rejected.md) for why this matters.

## Comparison

All facts below come from official pages unless marked. Check the links: rules change.

| | Poki | CrazyGames | GameDistribution | Yandex Games | itch.io / own site |
|---|---|---|---|---|---|
| **Curation** | Very high. "Highly curated". | High. QA team and quality guidelines. | Lower (from my experience, not from an official statement). | Moderation against a rule list. | None. |
| **SDK needed** | Yes, for ads and metrics. | Optional in Basic Launch, mandatory in Full Launch. | Yes, for ads. | Yes. | No. |
| **Ads** | Poki SDK only | CrazyGames SDK only | GD SDK | Yandex SDK only | Your choice (or none). |
| **Size / limits** | Keep first download small, load under 10 s (guideline). | 250 MB total, 1,500 files, 50 MB initial (20 MB for the mobile homepage). | I found no official limits. | 100 MB total. | 500 MB extracted, 1,000 files, 200 MB per file. |
| **Aspect ratio** | 16:9; sizes 640x360, 836x470 or 1031x580. | Landscape for desktop; portrait allowed. | Not verified. | Desktop long side at most 2x the short side; set orientation in the draft. | You choose. |
| **Exclusivity** | Prefers web exclusive (per its site). | Not mentioned on pages I read. | Third party says non-exclusive. Verify. | Not verified. | No. |
| **Review time** | 1 to 2 weeks, then 2 to 3 months to release. | Not stated on pages I read. | Up to 2 weeks for activation. | Not verified. | Instant. |
| **Best for** | Strong, original, web-first games. | Games with clear fun and polish; mobile-friendly ones. | Getting a working game out with ads. | Russian-speaking and nearby markets; needs translations. | Testing, feedback, portfolio. |

Sources: [Poki requirements](https://developers.poki.com/guide/requirements-quality) · [Poki final review](https://developers.poki.com/guide/final-review) · [CrazyGames technical](https://docs.crazygames.com/requirements/technical/) · [GameDistribution SDK wiki](https://github.com/GameDistribution/GD-HTML5/wiki/SDK-Implementation) · [Yandex requirements](https://yandex.com/dev/games/doc/en/concepts/requirements) · [itch.io HTML5 docs](https://itch.io/docs/creators/html5)

Other portals exist (for example Playgama, Y8, GameMonetize, GameSnacks). I have no first-hand experience with them, so I do not rate them here. If you do, please [share your experience](../.github/ISSUE_TEMPLATE/share-your-experience.md).

## A simple path

1. **itch.io first** (free, instant). Get real players and real feedback. You can also use it to test your build works in an iframe.
2. **Improve** until strangers keep playing.
3. **Try a curated portal** (Poki, CrazyGames) with your best game. Use their test tools if offered.
4. **If declined:** read the lessons, improve, or move on. Lower-bar portals (GameDistribution and others) can still take a working game.
5. **Localize** for Yandex if your game has text in several languages. It requires automatic language detection and translated gameplay text.

## One build per portal

Each portal wants its own SDK and its own rules. Do **not** ship one build with every SDK inside. Make one build mode per portal (for example `build:poki`, `build:crazygames`, `build:web`). The [adapter example](../examples/portal-adapter/README.md) shows a pattern, and the [checker](../tools/release-check/README.md) can fail a build that contains the wrong SDK.

## Before you sign anything

- Read the developer agreement.
- Check exclusivity: what is covered, how long, what "web" includes.
- Check payment terms: threshold, schedule, taxes.
- Do not agree to something you do not understand. Ask the portal in writing.

Next: [3. Technical requirements](03-technical-requirements.md)
