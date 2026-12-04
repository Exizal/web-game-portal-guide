# 1. How web game portals work

A **web game portal** is a website that hosts browser games and shows them to millions of visitors. You give the portal your game. The portal shows ads around it and next to it. You usually earn a share of the ad money.

Think of it like a shop that takes your product on its shelf. The shop gets the visitors. You get access to them. In exchange, the shop sets rules.

## The basic deal

| Part | What happens |
|---|---|
| You build | An HTML5 game: HTML, JavaScript, images, sound. It runs in a browser tab or an iframe. |
| You upload | A zip of your built game. Some portals also ask for a thumbnail, screenshots, a video and a description. |
| The portal reviews | People at the portal play it and judge it. See [below](#review). |
| The portal hosts | Your game runs on **their** domain, inside **their** page. |
| Ads | The portal's ad system shows ads. Your game calls the portal's **SDK** (a small script) to say when an ad may show. See [04](04-sdk-integration.md). |
| You get paid | Usually a share of ad revenue. |

## Revenue share

Most portals pay a share of the ad revenue your game earns. **The exact percentages differ, change over time, and are often negotiated or only visible inside the developer agreement.**

What I could confirm from official pages:

- **CrazyGames:** the main way to earn is a share of ad revenue, and only ads from the CrazyGames SDK are allowed. The overview page does not state the percentage. ([source](https://docs.crazygames.com/requirements/intro/))
- **Poki:** official pages I read do not publish a percentage. Third-party sites quote numbers and disagree with each other, so I do not repeat them.
- **GameDistribution:** I could not find the split on an official page. A third-party comparison quotes a figure, but I did not verify it.
- **Yandex Games:** the requirements require that monetization is on, with ads or in-app purchases. ([source](https://yandex.com/dev/games/doc/en/concepts/requirements))

**What to do:** read the developer agreement before you sign. Ask the portal about the split. Never plan your rent around a number you read on a blog.

## Exclusivity

Some portals want to be the **only** place on the web that has your game, sometimes for a fixed time. In return they may offer better terms or promotion.

- Poki says on its site that exclusivity applies to the web only, and that it prefers working with developers on a web-exclusive basis. Terms are agreed per game. ([source](https://sdk.poki.com/))
- CrazyGames: the pages I read do not mention exclusivity.
- GameDistribution: a third-party comparison says the licence is non-exclusive but the build must match the latest version published elsewhere. I did not verify this on an official page. Check the agreement.

**Rule of thumb:** do not sign exclusivity for a first, untested game. Exclusive means you cannot also put it on itch.io or another portal for the agreed time. Read the term and what "web" covers (does it include your own site?).

## Review

Portals are not all equally strict.

| Style | What it means | Example |
|---|---|---|
| **Curated** | A team picks games they believe their players will love. Most submissions are declined. | Poki and CrazyGames both describe a quality bar and test games with players or QA. |
| **Open-ish** | If your game works and is allowed content, it is usually accepted. | The smaller portals; see [02](02-picking-a-portal.md). |

Official descriptions I read:

- **Poki** is "highly curated". A review of originality and craft takes 1 to 2 weeks. If you pass, release takes about 2 to 3 months (legal, QA, soft release, global release). If you do not pass, you can still submit other games. ([final review](https://developers.poki.com/guide/final-review))
- **CrazyGames** has two stages. In **Basic Launch** you can publish without the SDK, but there is no monetization and ads are off. After selection for **Full Launch** you must meet all integration requirements. ([requirements](https://docs.crazygames.com/requirements/intro/))
- **GameDistribution** has an **activation** step: you upload the game, view the pre-roll ad once in their test iframe, and the integration is approved after that. They say it can take up to two weeks. ([SDK wiki](https://github.com/GameDistribution/GD-HTML5/wiki/SDK-Implementation))
- **Yandex Games** checks your game against a numbered list of moderation rules. ([requirements](https://yandex.com/dev/games/doc/en/concepts/requirements))

## What "declined" really means

A decline usually means one of three things:

1. **Quality:** the game feels unfinished or buggy.
2. **Originality:** too many similar games already exist, or yours is a clone.
3. **Fit:** it does not match what the portal's players want right now. (Poki says a decline can simply mean the portfolio is covered.)

It rarely means "your code is wrong". See [06](06-why-games-get-rejected.md).

## Words you will see

| Word | Meaning |
|---|---|
| **SDK** | A script from the portal. Your game calls it to show ads, save data, and report events. |
| **Interstitial / midgame / commercial break** | A video ad shown between levels. |
| **Rewarded ad** | A video ad the player chooses to watch for a reward. |
| **Gameplay events** | Messages telling the portal "the player is playing now" and "stopped". |
| **Pre-roll** | An ad shown before the game starts. |
| **iframe** | The portal embeds your game in a window inside their page. |
| **C2P (conversion to play)** | Poki's name for the share of visitors who reach actual gameplay. |

Next: [2. Picking a portal](02-picking-a-portal.md)
