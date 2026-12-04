# Release checker

The checker is published on npm as **[`web-portal-check`](../../packages/web-portal-check/README.md)**. The code lives in `packages/web-portal-check/`. `tools/release-check/check.mjs` is a small wrapper that runs the same code, so older commands keep working.

A script that inspects a **built** HTML5 game folder and reports things portal reviewers and portal tooling commonly complain about.

- No npm packages. Needs **Node 18 or newer**.
- Reads files only. It does not run your game, open a browser, or touch the network.
- Works with any engine or bundler. It only needs a folder with `index.html`.

## Usage

```
npx web-portal-check path/to/dist --portal poki
```

From a clone of this repo (nothing to install) the old command still works:

```
node tools/release-check/check.mjs --dist path/to/dist --portal poki
```

| Option | Meaning |
|---|---|
| `DIR` or `--dist DIR` | The built game folder (required). `index.html` must be at its root. |
| `--portal NAME` | `web` (default), `poki`, `crazygames`, `gamedistribution`, `yandex` or `itch`. Changes the allowed SDK host and the limits. |
| `--max-initial-mb N` | Warn when the whole build is bigger than N MB (default 10). This is a guideline of mine, not a portal rule. |
| `--forbid a,b,c` | Extra words that must not appear in your code (case-insensitive). |
| `--json` | Print machine-readable output. |

Also: `--help`, `--version`.

Exit code: `0` no FAIL, `1` at least one FAIL, `2` bad arguments. WARNs do not fail the run. So you can use it in a release script or CI.

Try it on the sample game:

```
node tools/release-check/check.mjs --dist examples/sample-dist --portal web
```

## What it checks

| Check | Level |
|---|---|
| `index.html` at the root | FAIL |
| File count / total size / single-file / path length limits from official docs (CrazyGames, Yandex, itch.io) | FAIL |
| Whole build over `--max-initial-mb` | WARN |
| Junk files: source maps, `.DS_Store`, `Thumbs.db`, art source files, logs | WARN |
| Secret-looking files: `.env`, `.pem`, `.key` | FAIL |
| Absolute paths (`/game.js`) | FAIL |
| Files named in `index.html` or CSS that do not exist, or exist with different letter case | FAIL |
| Outside web addresses other than the chosen portal's SDK host | FAIL |
| Web fonts / remote stylesheets | FAIL |
| Leftover words: `fake ad`, `debugger`, `localhost`, `__debug`, ... plus yours | FAIL |
| More than 5 `console.log` calls | WARN |
| `viewport` meta tag | FAIL |
| `user-select: none`, a `<title>` | WARN |
| Another portal's SDK inside this build | FAIL |
| This portal's SDK script / usual SDK calls not found | WARN |

## What it does NOT do

- It cannot tell if your game is fun or original. Most rejections are about that. See [docs/06](../../docs/06-why-games-get-rejected.md).
- It does not run the game. Play it on a phone and on a fresh browser profile.
- A **word search finds false alarms** (for example "localhost" in a harmless comment). Look at each hit.
- A minified bundle can hide text. A leftover that a bundler renamed will not be found.
- The portal limits in the script are copied from official docs as of December 2026. They may change. Check the [docs](../../docs/03-technical-requirements.md) and open an issue if one is out of date.

## Adding your own checks

The checks are in one file of plain JavaScript, `packages/web-portal-check/src/check.mjs`. Each check is one `check(name, passed, detailIfFailed, level)` line in `run()`. Copy a line and change it.

## License

MIT. See [LICENSE-CODE](../../LICENSE-CODE).
