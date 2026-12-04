#!/usr/bin/env node
// web-game-portal-guide: release checker (MIT). No npm packages. Node >= 18.
//
// Checks a BUILT HTML5 game (a folder with index.html) for the problems portal reviewers and
// portal tooling usually complain about. It reads files only. It does not run your game.
//
//   node check.mjs --dist path/to/dist [--portal web|poki|crazygames|gamedistribution|yandex|itch]
//                  [--max-initial-mb 10] [--forbid word1,word2] [--json]
//
// Exit code: 0 = no FAIL (WARNs allowed), 1 = at least one FAIL, 2 = bad usage.

import fs from 'node:fs'
import path from 'node:path'
import zlib from 'node:zlib'

const PORTALS = ['web', 'poki', 'crazygames', 'gamedistribution', 'yandex', 'itch']

// The one outside host each portal build may name (its SDK). Check the portal docs: these can change.
const SDK_HOSTS = {
  web: [],
  itch: [],
  poki: ['game-cdn.poki.com'],
  crazygames: ['sdk.crazygames.com'],
  gamedistribution: ['html5.api.gamedistribution.com'],
  yandex: [], // Yandex serves its SDK from /sdk.js on its own host
}
// A string in the page that tells which SDK is loaded.
const SDK_MARKERS = {
  poki: /poki-sdk|PokiSDK/,
  crazygames: /sdk\.crazygames\.com|CrazyGames\.SDK|window\.CrazyGames/,
  gamedistribution: /gamedistribution\.com|GD_OPTIONS|gdsdk/,
  yandex: /YaGames|\/sdk\.js/,
}
// Calls we expect to see in the code when the portal's SDK is used.
const EXPECTED_CALLS = {
  poki: ['gameLoadingFinished', 'gameplayStart', 'gameplayStop', 'commercialBreak'],
  crazygames: ['gameplayStart', 'gameplayStop', 'requestAd'],
  gamedistribution: ['showAd', 'SDK_GAME_PAUSE', 'SDK_GAME_START'],
  yandex: ['LoadingAPI', 'GameplayAPI', 'showFullscreenAdv'],
}
// Per-portal file limits. Only numbers found in the official docs are listed (see docs/03).
const LIMITS = {
  crazygames: { files: 1500, totalMB: 250 },
  yandex: { totalMB: 100 },
  itch: { files: 1000, totalMB: 500, singleMB: 200, pathLen: 240 },
}
// Words that should never ship. Test hooks, fake ads and debug leftovers.
const DEFAULT_FORBID = ['fake commercial ad', 'fake ad', 'test ad', 'debugger', 'localhost', '127.0.0.1', '__debug', '?debug', 'devtools', 'TODO remove']
const JUNK = [/\.map$/i, /(^|\/)\.DS_Store$/, /(^|\/)Thumbs\.db$/i, /(^|\/)desktop\.ini$/i, /(^|\/)\.env/, /(^|\/)node_modules\//, /(^|\/)\.git(\/|$)/, /\.(psd|kra|blend|xcf|ase|aseprite)$/i, /\.(log|bak|tmp)$/i]
const TEXT_EXT = /\.(html?|js|mjs|css|json|svg|txt|xml)$/i

function usage(msg) {
  if (msg) console.error(`Error: ${msg}\n`)
  console.error('Usage: node check.mjs --dist DIR [--portal web|poki|crazygames|gamedistribution|yandex|itch] [--max-initial-mb N] [--forbid a,b] [--json]')
  process.exit(2)
}

function parseArgs(argv) {
  const o = { dist: null, portal: 'web', maxMB: 10, forbid: [], json: false }
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i]
    if (a === '--dist') o.dist = argv[++i]
    else if (a === '--portal') o.portal = argv[++i]
    else if (a === '--max-initial-mb') o.maxMB = Number(argv[++i])
    else if (a === '--forbid') o.forbid = String(argv[++i] || '').split(',').map((s) => s.trim()).filter(Boolean)
    else if (a === '--json') o.json = true
    else if (a === '-h' || a === '--help') usage()
    else usage(`unknown argument ${a}`)
  }
  if (!o.dist) usage('--dist is required')
  if (!PORTALS.includes(o.portal)) usage(`--portal must be one of: ${PORTALS.join(', ')}`)
  if (!Number.isFinite(o.maxMB) || o.maxMB <= 0) usage('--max-initial-mb must be a positive number')
  return o
}

function walk(dir, base = dir, out = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, e.name)
    if (e.isDirectory()) walk(full, base, out)
    else if (e.isFile()) out.push({ full, rel: path.relative(base, full).split(path.sep).join('/') })
  }
  return out
}

const mb = (b) => (b / 1024 / 1024).toFixed(2)
const kb = (b) => (b / 1024).toFixed(1)

function run(opts) {
  const results = [] // { level: 'PASS'|'WARN'|'FAIL', name, detail }
  const add = (level, name, detail = '') => results.push({ level, name, detail })
  const check = (name, ok, detail = '', level = 'FAIL') => add(ok ? 'PASS' : level, name, ok ? '' : detail)

  const dist = path.resolve(opts.dist)
  if (!fs.existsSync(dist) || !fs.statSync(dist).isDirectory()) {
    add('FAIL', 'dist folder exists', `${opts.dist} is not a folder`)
    return results
  }
  const files = walk(dist)
  const indexFile = files.find((f) => f.rel === 'index.html')
  check('index.html is at the root of the folder', !!indexFile, 'Portals and itch.io look for index.html at the root of your zip. Zip the contents of the folder, not the folder itself.')
  if (!indexFile) return results

  // ---- size
  let raw = 0
  let gz = 0
  for (const f of files) {
    const buf = fs.readFileSync(f.full)
    f.size = buf.length
    raw += f.size
    gz += zlib.gzipSync(buf).length
    f.text = TEXT_EXT.test(f.rel) ? buf.toString('utf8') : ''
  }
  const top = [...files].sort((a, b) => b.size - a.size).slice(0, 3).map((f) => `${f.rel} ${kb(f.size)} kB`).join(', ')
  add('PASS', `size: ${files.length} files, ${mb(raw)} MB raw, ${mb(gz)} MB gzip`, `largest: ${top}`)
  check(`whole build is at most ${opts.maxMB} MB (a guideline, not a portal rule; change with --max-initial-mb)`, raw <= opts.maxMB * 1024 * 1024, `${mb(raw)} MB. Smaller means faster loading. Load in stages if you can.`, 'WARN')
  const lim = LIMITS[opts.portal]
  if (lim) {
    if (lim.files) check(`${opts.portal}: at most ${lim.files} files`, files.length <= lim.files, `${files.length} files`)
    if (lim.totalMB) check(`${opts.portal}: at most ${lim.totalMB} MB in total`, raw <= lim.totalMB * 1024 * 1024, `${mb(raw)} MB`)
    if (lim.singleMB) check(`${opts.portal}: no single file over ${lim.singleMB} MB`, files.every((f) => f.size <= lim.singleMB * 1024 * 1024), files.filter((f) => f.size > lim.singleMB * 1024 * 1024).map((f) => f.rel).join(', '))
    if (lim.pathLen) check(`${opts.portal}: paths at most ${lim.pathLen} characters`, files.every((f) => f.rel.length <= lim.pathLen), 'a path is too long')
  }

  // ---- junk
  const junk = files.filter((f) => JUNK.some((re) => re.test(f.rel))).map((f) => f.rel)
  check('no junk files (source maps, OS files, .env, editor or art source files, logs)', junk.length === 0, junk.slice(0, 8).join(', ') + (junk.length > 8 ? ' ...' : ''), 'WARN')
  const secretish = files.filter((f) => /(^|\/)\.env|\.pem$|\.key$|id_rsa/.test(f.rel)).map((f) => f.rel)
  check('no secret-looking files (.env, .pem, .key)', secretish.length === 0, secretish.join(', '))

  const page = indexFile.text
  const code = files.filter((f) => /\.(html?|js|mjs|css)$/i.test(f.rel)).map((f) => f.text).join('\n')

  // ---- paths: relative, and they exist with the exact case
  const refs = [...page.matchAll(/\b(?:src|href)\s*=\s*["']([^"']+)["']/gi)].map((m) => m[1]).filter((r) => !/^(#|data:|mailto:|javascript:)/i.test(r))
  const cssRefs = files.filter((f) => /\.css$/i.test(f.rel)).flatMap((f) => [...f.text.matchAll(/url\(\s*["']?([^"')]+)["']?\s*\)/gi)].map((m) => m[1])).filter((r) => !/^(#|data:)/i.test(r))
  const localRefs = [...refs, ...cssRefs].filter((r) => !/^(https?:)?\/\//i.test(r))
  const absolute = localRefs.filter((r) => r.startsWith('/') && !(opts.portal === 'yandex' && r === '/sdk.js'))
  check('all file paths are relative (no leading "/")', absolute.length === 0, `absolute: ${absolute.join(', ')}. They break when the game is hosted in a sub-folder. Use ./file.js or file.js.`)
  const have = new Set(files.map((f) => f.rel))
  const haveLower = new Map(files.map((f) => [f.rel.toLowerCase(), f.rel]))
  const missing = []
  const wrongCase = []
  for (const r of localRefs) {
    if (r.startsWith('/')) continue
    const clean = decodeURIComponent(r.split(/[?#]/)[0].replace(/^\.\//, ''))
    if (!clean || have.has(clean)) continue
    if (haveLower.has(clean.toLowerCase())) wrongCase.push(`${clean} (file is ${haveLower.get(clean.toLowerCase())})`)
    else missing.push(clean)
  }
  check('every file named in index.html or CSS exists', missing.length === 0, missing.join(', '))
  check('file names use exactly the right letter case (Linux servers are case-sensitive)', wrongCase.length === 0, wrongCase.join(', '))

  // ---- external URLs
  const urls = [...new Set([...code.matchAll(/https?:\/\/[a-z0-9.-]+/gi)].map((m) => m[0]))]
  const okHosts = SDK_HOSTS[opts.portal]
  const outside = urls.filter((u) => !/^https?:\/\/(www\.)?w3\.org$/i.test(u) && !okHosts.some((h) => u.toLowerCase().endsWith(h)))
  check(`no outside web addresses except this portal's SDK${okHosts.length ? ` (${okHosts.join(', ')})` : ''}`, outside.length === 0, `found: ${outside.slice(0, 10).join(', ')}. Portals may block outside requests, and some forbid outside links. Bundle fonts, images and libraries. If one is a link the player can click, check the portal's link rules.`)
  check('no web fonts or remote stylesheets', !/fonts\.googleapis|fonts\.gstatic|<link[^>]+stylesheet[^>]+https?:/i.test(code), 'Bundle the font file in your build.')

  // ---- leftovers
  const lower = code.toLowerCase()
  const hits = [...DEFAULT_FORBID, ...opts.forbid].filter((w) => lower.includes(w.toLowerCase()))
  check('no test hooks, fake ads or debug leftovers (word list; add yours with --forbid)', hits.length === 0, `found: ${hits.join(', ')}. This may be a false alarm: look at each one. Remember: submit exactly what players will get.`)
  const logs = (code.match(/console\.(log|debug)\(/g) || []).length
  check('few console.log calls', logs <= 5, `${logs} console.log/debug calls. A clean console looks careful.`, 'WARN')

  // ---- page basics
  check('index.html has a viewport meta tag', /<meta[^>]+name=["']viewport["']/i.test(page), 'Add <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">.')
  check('index.html or CSS sets user-select: none (stops text selection and magnifier on phones)', /user-select\s*:\s*none/i.test(code), 'CrazyGames asks for this on the body. It is good practice everywhere.', 'WARN')
  check('index.html has a <title>', /<title>[^<]+<\/title>/i.test(page), 'Give the page a real title.', 'WARN')

  // ---- SDK
  const foreign = Object.entries(SDK_MARKERS).filter(([p, re]) => p !== opts.portal && re.test(code)).map(([p]) => p)
  if (opts.portal === 'web' || opts.portal === 'itch') {
    check('no portal SDK in a plain web / itch.io build', foreign.length === 0, `looks like it includes the ${foreign.join(', ')} SDK`, 'WARN')
  } else {
    check(`the ${opts.portal} SDK is loaded by this build`, SDK_MARKERS[opts.portal].test(code), 'No sign of the SDK script. Some portals add it for you when you upload, so this can be a false alarm. Read their docs.', 'WARN')
    check("no other portal's SDK in this build", foreign.length === 0, `also found: ${foreign.join(', ')}. Make one build per portal.`)
    const missingCalls = EXPECTED_CALLS[opts.portal].filter((c) => !code.includes(c))
    check(`code mentions the usual ${opts.portal} SDK calls`, missingCalls.length === 0, `not found: ${missingCalls.join(', ')}. Not every game needs every call, but check the portal's docs.`, 'WARN')
  }
  return results
}

const opts = parseArgs(process.argv.slice(2))
const results = run(opts)
const fails = results.filter((r) => r.level === 'FAIL').length
const warns = results.filter((r) => r.level === 'WARN').length
if (opts.json) {
  console.log(JSON.stringify({ portal: opts.portal, dist: opts.dist, fails, warns, results }, null, 2))
} else {
  console.log(`Release check for "${opts.dist}" as portal "${opts.portal}"\n`)
  for (const r of results) console.log(`${r.level.padEnd(4)}  ${r.name}${r.detail ? `\n        ${r.detail}` : ''}`)
  console.log(`\n${fails} FAIL, ${warns} WARN, ${results.length - fails - warns} PASS`)
  if (fails === 0) console.log('This does NOT replace playing the game yourself on a phone and on a fresh browser profile.')
}
process.exit(fails ? 1 : 0)
