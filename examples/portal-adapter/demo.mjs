// Runs the adapter against a fake Poki SDK in plain Node, so you can see the rules working:
//   node examples/portal-adapter/demo.mjs
import { createPlatform, pokiAdapter } from './platform.js'

const log = []
globalThis.window = {
  PokiSDK: {
    init: async () => log.push('sdk: init'),
    gameLoadingFinished: () => log.push('sdk: gameLoadingFinished'),
    gameplayStart: () => log.push('sdk: gameplayStart'),
    gameplayStop: () => log.push('sdk: gameplayStop'),
    commercialBreak: async (onStart) => { onStart(); log.push('sdk: commercialBreak (ad plays)') },
    rewardedBreak: async (onStart) => { onStart(); log.push('sdk: rewardedBreak (ad plays)'); return true },
  },
}

const platform = createPlatform(pokiAdapter, {
  onAdStart: () => log.push('game: paused + muted'),
  onAdEnd: () => log.push('game: unmuted (still paused until the player continues)'),
})

platform.loadingFinished() // before init: held back
platform.gameplayStart() // before init: held back
await platform.init()
platform.gameplayStart() // duplicate: ignored
platform.gameplayStart() // duplicate: ignored
await platform.interstitial() // stops gameplay first, mutes, plays, unmutes
platform.gameplayStart()
const reward = await platform.rewarded()
log.push(`game: reward granted = ${reward}`)

console.log(log.join('\n'))

const expected = [
  'sdk: init',
  'sdk: gameLoadingFinished',
  'sdk: gameplayStart',
  'sdk: gameplayStop',
  'game: paused + muted',
  'sdk: commercialBreak (ad plays)',
  'game: unmuted (still paused until the player continues)',
  'sdk: gameplayStart',
  'sdk: gameplayStop',
  'game: paused + muted',
  'sdk: rewardedBreak (ad plays)',
  'game: unmuted (still paused until the player continues)',
  'game: reward granted = true',
]
if (JSON.stringify(log) !== JSON.stringify(expected)) {
  console.error('\nUNEXPECTED ORDER')
  process.exit(1)
}
console.log('\nOK: events came in the right order, with no duplicates.')
