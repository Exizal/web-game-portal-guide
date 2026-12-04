# Contributing

Thank you for helping! You do not need to be an expert. Many of the best contributions are one-line corrections.

## The most useful things you can do

1. **Report a changed portal rule.** Portals update their docs. Use the "Portal requirement changed" issue form.
2. **Share your own experience.** Accepted, declined, or stuck? Other portals (Playgama, Y8, GameMonetize, GameSnacks, and more)? Your story helps. Use the "Share your experience" form.
3. **Fix a typo or unclear sentence.** Open a pull request directly.
4. **Add a check to the release checker.** Keep it dependency-free.

## Ground rules

- **Be honest and specific.** Say what happened to *you*. Do not invent numbers, quotes or statistics.
- **Link the official source** for any rule or number. If you only have a forum post or your own experience, say so.
- **Mark uncertainty.** "I could not confirm this" is a good sentence.
- **No private data.** No emails, account or game IDs, API keys, or screenshots of your dashboard with IDs.
- **No insults.** Rejections hurt. Keep it kind and useful. Do not name or shame individual reviewers.
- **Plain English.** Short sentences. Explain words like "SDK" the first time.
- **No affiliate or promotional links.**

## How to open an issue (no Git needed)

1. Go to the **Issues** tab.
2. Click **New issue** and pick a form.
3. Fill it in. A rough answer is fine.

## How to send a change (pull request)

1. Click the pencil icon on any file on GitHub. Edit. GitHub offers to open a pull request.
2. Or: fork the repo, change files, open a pull request.
3. Say in the description what changed and link your source.

## For code in `tools/` and `examples/`

- Plain JavaScript. **Node 18 or newer. No npm packages.**
- Run the checker on the sample, and the adapter demo, before you open the pull request:

```
node tools/release-check/check.mjs --dist examples/sample-dist --portal web
node examples/portal-adapter/demo.mjs
(cd packages/web-portal-check && node --test)
```

- Keep files small and readable. A beginner should be able to follow them.

## Licensing

By contributing, you agree that your docs contributions are licensed under CC BY 4.0, and your code contributions under MIT. See [LICENSE](LICENSE).

## Questions?

Open an issue and say what you are trying to do.
