# web-portal-check

Check a **built** HTML5 game before you submit it to a web game portal (Poki, CrazyGames, GameDistribution, Yandex Games, itch.io). It reads files only. It does not run your game or use the network.

- No dependencies. Node 18 or newer.
- Works with any engine or bundler. It needs a folder with `index.html` at its root.

## Usage

```
npx web-portal-check ./dist --portal poki
```

Or install it for a project: `npm i -D web-portal-check`, then add `"check": "web-portal-check ./dist --portal poki"` to your scripts.

| Option | Meaning |
|---|---|
| `DIR` or `--dist DIR` | The built game folder (required). |
| `--portal NAME` | `web` (default), `poki`, `crazygames`, `gamedistribution`, `yandex` or `itch`. Sets the allowed SDK host and the size limits. |
| `--max-initial-mb N` | Warn when the whole build is bigger than N MB (default 10). A guideline, not a portal rule. |
| `--forbid a,b,c` | Extra words that must not appear in your code (case-insensitive). |
| `--json` | Machine-readable output. |
| `-h`, `--help` | Show help. |
| `-v`, `--version` | Show the version. |

## What it checks

- `index.html` at the root; file count, total size, single-file size and path length limits from official docs
- Junk files (source maps, OS files, art source files, logs) and secret-looking files (`.env`, `.pem`, `.key`)
- Relative paths, files that exist, exact letter case
- Outside web addresses other than the portal's SDK host; web fonts and remote stylesheets
- Leftovers: fake ads, `debugger`, `localhost`, debug flags, many `console.log` calls
- Viewport meta tag, `user-select: none`, `<title>`
- The right portal SDK present, no other portal's SDK, the usual SDK calls

It cannot tell if your game is fun or original, and it does not replace playing the game on a phone. Word searches can give false alarms: look at each hit.

## Exit codes

| Code | Meaning |
|---|---|
| `0` | No FAIL (WARNs are allowed) |
| `1` | At least one FAIL |
| `2` | Bad arguments |

## JSON output

```
npx web-portal-check ./dist --portal web --json
```

```json
{
  "portal": "web",
  "dist": "./dist",
  "fails": 0,
  "warns": 1,
  "results": [
    { "level": "PASS", "name": "index.html is at the root of the folder", "detail": "" },
    { "level": "WARN", "name": "a check name", "detail": "why it failed" }
  ]
}
```

`level` is `PASS`, `WARN` or `FAIL`. `detail` is empty for a PASS (the size line is the one exception: its `detail` lists the largest files).

## Guide

Part of the [web-game-portal-guide](https://github.com/Exizal/web-game-portal-guide): what portals expect, why games get rejected, and a release checklist.

## Maintainer: publishing

See [docs/MAINTAINING.md](https://github.com/Exizal/web-game-portal-guide/blob/main/docs/MAINTAINING.md) in the repo.

## License

MIT
