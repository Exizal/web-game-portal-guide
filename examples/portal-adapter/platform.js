// A minimal portal adapter in plain JavaScript (MIT). No build step, no packages.
//
// Idea: your game talks to ONE small object (`platform`). One adapter per portal hides the SDK
// differences. The wrapper enforces the rules every portal shares:
//   - the game never crashes if the SDK is missing or blocked (ad blockers, wrong host)
//   - gameplayStart / gameplayStop are never sent twice in a row
//   - nothing reaches the SDK before init() has finished
//   - the game is paused and muted for the whole ad, then restored
//   - an ad can never freeze the game forever (timeout)
//
// SDK method names below follow each portal's public docs as of Dec 2026. Check the docs (links in
// docs/04-sdk-integration.md) before shipping: SDKs change.

const INIT_TIMEOUT_MS = 5000
const AD_TIMEOUT_MS = 90000
const timeout = (ms) => new Promise((_, reject) => setTimeout(() => reject(new Error('timeout')), ms))

// ---- Adapters. Each one needs the same small set of functions. -------------------------------

export const noopAdapter = {
  async init() {},
  loadingFinished() {},
  gameplayStart() {},
  gameplayStop() {},
  /** Resolves true if an ad was shown (interstitial) or watched to the end (rewarded). */
  async ad(_kind, _onStart) { return false },
  hasRewarded: false,
}

let pokiOk = false
export const pokiAdapter = {
  ...noopAdapter,
  async init() {
    try { await Promise.race([window.PokiSDK.init(), timeout(INIT_TIMEOUT_MS)]); pokiOk = true } catch { pokiOk = false }
  },
  loadingFinished() { if (pokiOk) window.PokiSDK.gameLoadingFinished() },
  gameplayStart() { if (pokiOk) window.PokiSDK.gameplayStart() },
  gameplayStop() { if (pokiOk) window.PokiSDK.gameplayStop() },
  async ad(kind, onStart) {
    if (!pokiOk) return false
    try {
      if (kind === 'rewarded') return (await Promise.race([window.PokiSDK.rewardedBreak(onStart), timeout(AD_TIMEOUT_MS)])) === true
      await Promise.race([window.PokiSDK.commercialBreak(onStart), timeout(AD_TIMEOUT_MS)])
      return true
    } catch { return false }
  },
  get hasRewarded() { return pokiOk },
}

let cgOk = false
const cg = () => window.CrazyGames && window.CrazyGames.SDK
export const crazyGamesAdapter = {
  ...noopAdapter,
  async init() {
    try { await Promise.race([cg().init(), timeout(INIT_TIMEOUT_MS)]); cgOk = true } catch { cgOk = false }
  },
  gameplayStart() { if (cgOk) cg().game.gameplayStart() },
  gameplayStop() { if (cgOk) cg().game.gameplayStop() },
  ad(kind, onStart) {
    if (!cgOk) return Promise.resolve(false)
    return new Promise((resolve) => {
      const guard = setTimeout(() => resolve(false), AD_TIMEOUT_MS)
      const done = (ok) => { clearTimeout(guard); resolve(ok) }
      try {
        cg().ad.requestAd(kind === 'rewarded' ? 'rewarded' : 'midgame', {
          adStarted: onStart,
          adFinished: () => done(true),
          adError: () => done(false), // no reward on error
        })
      } catch { done(false) }
    })
  },
  get hasRewarded() { return cgOk },
}

let yaSdk = null
export const yandexAdapter = {
  ...noopAdapter,
  async init() {
    try { yaSdk = await Promise.race([window.YaGames.init(), timeout(INIT_TIMEOUT_MS)]) } catch { yaSdk = null }
  },
  loadingFinished() { yaSdk?.features?.LoadingAPI?.ready() },
  gameplayStart() { yaSdk?.features?.GameplayAPI?.start() },
  gameplayStop() { yaSdk?.features?.GameplayAPI?.stop() },
  ad(kind, onStart) {
    if (!yaSdk) return Promise.resolve(false)
    return new Promise((resolve) => {
      const guard = setTimeout(() => resolve(false), AD_TIMEOUT_MS)
      let rewarded = false
      const done = (ok) => { clearTimeout(guard); resolve(ok) }
      const callbacks = {
        onOpen: onStart,
        onRewarded: () => { rewarded = true },
        onClose: () => done(kind === 'interstitial' ? true : rewarded),
        onError: () => done(false),
        onOffline: () => done(false),
      }
      if (kind === 'interstitial') yaSdk.adv.showFullscreenAdv({ callbacks })
      else yaSdk.adv.showRewardedVideo({ callbacks })
    })
  },
  get hasRewarded() { return yaSdk !== null },
}

// GameDistribution reports ads through events (SDK_GAME_PAUSE = ad starts, SDK_GAME_START = ad over).
// Wire GD_OPTIONS.onEvent to call `gdEvent` (see docs/04) and handle the pre-roll the same way as a game-started ad.
export const gameDistributionAdapter = {
  ...noopAdapter,
  async ad(kind, onStart) {
    if (kind === 'rewarded') return false // needs separate setup in the GD panel
    if (typeof window.gdsdk?.showAd !== 'function') return false
    try { onStart(); await Promise.race([window.gdsdk.showAd(), timeout(AD_TIMEOUT_MS)]); return true } catch { return false }
  },
}

// ---- The wrapper your game uses. -------------------------------------------------------------

/**
 * @param {typeof noopAdapter} adapter  one of the adapters above
 * @param {{ onAdStart?: () => void, onAdEnd?: () => void }} hooks  pause + mute / restore. YOUR code goes here.
 */
export function createPlatform(adapter, hooks = {}) {
  let wantPlaying = false // what the game wants
  let sentPlaying = false // what the SDK was last told
  let inAd = false
  let loaded = false
  let ready = false

  const sync = () => {
    if (!ready || inAd || wantPlaying === sentPlaying) return
    sentPlaying = wantPlaying
    if (wantPlaying) adapter.gameplayStart()
    else adapter.gameplayStop()
  }

  async function runAd(kind) {
    wantPlaying = false
    sync() // an ad always starts from "gameplay stopped"
    inAd = true
    let started = false
    const begin = () => { if (!started) { started = true; hooks.onAdStart?.() } }
    try { return await adapter.ad(kind, begin) } catch { return false } finally {
      inAd = false
      if (started) hooks.onAdEnd?.()
    }
  }

  return {
    async init() {
      try { await adapter.init() } catch { /* run without the portal */ }
      ready = true
      if (loaded) adapter.loadingFinished()
      sync()
    },
    /** Call once when the game can be played (assets loaded). */
    loadingFinished() { if (loaded) return; loaded = true; if (ready) adapter.loadingFinished() },
    /** Call when the player is really playing (after the first input, not on menus). Safe to call often. */
    gameplayStart() { if (inAd) return; wantPlaying = true; sync() },
    /** Call on pause, level end, game over, menu, hidden tab. Safe to call often. */
    gameplayStop() { if (inAd) return; wantPlaying = false; sync() },
    /** Call at a natural break only (level end, after a death). Never on a menu button. Resolves when over. */
    async interstitial() { if (inAd || !ready) return false; return runAd('interstitial') },
    /** Only after the player clicked an opt-in button. Resolves true if you may give the reward. */
    async rewarded() { if (inAd || !ready || !adapter.hasRewarded) return false; return runAd('rewarded') },
    get hasRewarded() { return ready && adapter.hasRewarded },
    get inAd() { return inAd },
  }
}
