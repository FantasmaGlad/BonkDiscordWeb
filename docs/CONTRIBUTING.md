# Contributing

Issues and pull requests are written in English. An issue comes first for anything beyond a small fix. A pull request carries one logical change.

Commits follow Conventional Commits, in lower case, with a scope. Contributions are accepted under the [MIT license](../LICENSE). Contributions to the application go to its repository: [FantasmaGlad/Bonk, CONTRIBUTING.md](https://github.com/FantasmaGlad/Bonk/blob/main/docs/CONTRIBUTING.md). Vulnerabilities: [SECURITY.md](SECURITY.md).

## Build the site

Node 24 or later. React and TypeScript write static pages from the read-only JSON of the bot, `https://bot.bonk-os.app`. An answer that is absent or has another form stops the build, which names the field.

```bash
corepack enable
pnpm install --frozen-lockfile
pnpm lint
pnpm test
pnpm build
```

`pnpm test` opens the pages in Google Chrome, or in the program that `CHROME` names. `pnpm build` writes `dist/` from the versioned reading, `src/snapshot/sample.json`. `pnpm snapshot` reads the bot into `snapshot.json`, and `pnpm build snapshot.json` builds from it.
