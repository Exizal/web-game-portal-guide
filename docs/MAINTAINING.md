# Maintaining

## Publishing `web-portal-check` to npm

Only the owner does this. The package lives in `packages/web-portal-check/`.

One time:

```
npm login
```

Every release:

1. Update `CHANGELOG.md` and bump `version` in `packages/web-portal-check/package.json`.
2. Run the tests and look at what will ship:

```
cd packages/web-portal-check
node --test
npm pack --dry-run
```

3. Publish:

```
npm publish
```

4. Check it: `npx web-portal-check@latest --version`.

Notes:

- A published version cannot be changed. If something is wrong, bump the version and publish again.
- If your npm account has two-factor authentication, `npm publish` asks for the one-time code.
- Never commit `.npmrc` or tokens. `.gitignore` already lists `.npmrc` and `*.tgz`.
