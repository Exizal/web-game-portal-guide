# 5. Ad placement rules and good practice

Ads pay the bills for portals and for you. Placed badly, they annoy players and get your game rejected or flagged. This chapter collects the published rules, then my own rules of thumb. I mark which is which.

## What the portals say

### CrazyGames ([ads requirements](https://docs.crazygames.com/requirements/ads/))
- Only ads requested through the CrazyGames SDK.
- No ads or purchases before the player has had a reasonable amount of gameplay.
- Ads must not interrupt gameplay, trigger deceptively, or chain.
- **Midgame ads:** at logical points like level transitions or after a death. **Never** on navigation buttons such as main menu, settings or shop.
- **Rewarded ads:**
  - A special opportunity, not an expectation. Levels must not be completable only by watching an ad.
  - Do not offer too often. Use a timer or hide the button.
  - No chaining multiple ads for one reward.
  - The request button must not appear during active gameplay.
  - Clear and honest: show it is optional and that an ad plays (for example a video icon). Skip and close buttons must not be hidden or delayed.
  - Offer an alternative, such as paying with in-game currency.
  - Do not offer an out-of-lives ad every time a player loses a life.
  - Do not combine a midgame ad and a "watch rewarded to keep playing" offer between the same two levels.
  - On `adFinished` show the reward. On `adError` do not reward.
- **Banners:** only on screens that stay open at least 5 seconds on average, never during gameplay, never blocking UI, at most 2 per screen.
- **Ad blockers:** players must still be able to play. You may disable some features with a notice. Do not leave reward buttons clickable with no effect.
- Frequency: the SDK limits midgame ads to one per 3 minutes.

### Poki ([requirements](https://developers.poki.com/guide/requirements-quality), [SDK guide](https://developers.poki.com/guide/sdk-html5))
- Use only Poki's ad system. No third-party ads. **No internal ad timers.**
- Stay playable with an ad blocker. Do not grant rewards when a blocker is detected.
- Rewarded: always show a standard **continue button** of equal or larger size, shown at the same time, next to or above the reward button. Reward buttons must **not be green** and must include a 🎬 icon. Do not require multiple consecutive videos for one reward.
- Mute audio automatically during ads.
- Tell the player before a rewarded ad plays. A rewarded break resets the timer that governs commercial breaks.

### GameDistribution ([SDK wiki](https://github.com/GameDistribution/GD-HTML5/wiki/SDK-Implementation))
- Show ads only on **user input** and only **outside gameplay**.
- Mute and pause during the ad.
- Pre-roll: ideally on a Start / Play / Continue button. Mid-roll: ideally on Replay / Next / Menu buttons of a Game Over or Win screen.
- (Note: GameDistribution suggests ads on a Menu button after a game-over screen. CrazyGames forbids ads on navigation buttons. Follow the rules of the portal you are building for.)

### Yandex Games ([requirements](https://yandex.com/dev/games/doc/en/concepts/requirements))
- Ads only through the Yandex SDK. No third-party ads, not even static images or text.
- Ads at logical pauses and never interfering with gameplay.
- Rewarded videos optional, user-triggered, clearly labelled with the reward. Rewards are extra bonuses that do not block continued play.
- Only sticky banners as extra ad units. No custom banners. Do not imitate the ad units.
- Sound and gameplay pause during fullscreen ads. Save progress in case the player clicks the ad and returns.
- Ad orientation must match the game's.

## My rules of thumb (not portal rules)

These are habits that kept my own integrations clean. Adapt them.

1. **Ask at natural breaks only.** A natural break is where the player already stopped: results screen, level complete, death screen. Never in the middle of play. Never on pause, settings, or the first screen.
2. **No ad in the first minutes.** Let the player fall in love first. In one game I used: no interstitial in the first 3 minutes of a session and not before the player's 3rd finished race. In another: never at the first between-races moment, and at least 90 seconds between ads.
3. **Let the portal pace when it does.** On Poki, ask at every natural break. Poki decides. Do not add your own timer (and Poki forbids internal ad timers).
4. **Rate-limit yourself where the portal does not.** A simple limiter is a few lines: count breaks, remember the time of the last ad.
5. **One ad moment per break.** Do not show an interstitial and a rewarded offer in the same moment.
6. **Rewarded = a bonus, never a gate.** Examples that work: a coin bonus on the results screen; one respawn per race. Every level must be beatable without it.
7. **Show a plain "Continue" next to the reward button.** Poki requires it. It is also just kind.
8. **Hide the reward button when it cannot work.** After SDK init you know if rewarded is available.
9. **Make sure the game is frozen and silent for the whole ad,** including ads the portal shows on its own (a pre-roll, for example on GameDistribution).
10. **Guard against a callback that never comes.** A timeout stops a stuck ad from freezing the game forever.
11. **Block double clicks.** While an ad is requested or showing, ignore taps on the buttons that started it.
12. **Test without the SDK.** Ads fail: no fill, offline, ad blocker. Your game should simply continue.

## Placement examples

| Moment | Interstitial? | Rewarded offer? |
|---|---|---|
| Game start, first level | No | No |
| Level complete / results screen | Yes (at the continue button) | Yes (bonus) |
| Player just died | Yes, maybe (not every death) | Yes (one revive) |
| Main menu / settings / shop button | **No** | No |
| Mid-level | **No** | **No** |
| Pause | **No** | No |
| After tutorial | Not yet | No |

## Common ad mistakes that look bad to a reviewer

- Ad before the player has done anything.
- Ad on every death.
- Rewarded button that does nothing when blocked.
- A "fake ad" placeholder from your test build in your submission. See [06](06-why-games-get-rejected.md).
- Audio that keeps playing, or a game that keeps running behind the ad.
- A reward granted although the ad failed.

Next: [6. Why games get rejected](06-why-games-get-rejected.md)
