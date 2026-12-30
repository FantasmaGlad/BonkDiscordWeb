<p align="center">
  <img src="docs/icons/bonk.png" width="96" height="96" alt="Bonk">
</p>

<h1 align="center">BonkDiscordWeb</h1>

<p align="center">
  Source of discord.bonk-os.app, the website of the <a href="https://github.com/FantasmaGlad/BonkDiscord">Bonk Discord bot</a>.
</p>

<p align="center">
  <a href="https://discord.bonk-os.app">discord.bonk-os.app</a>,
  <a href="https://discord.bonk-os.app/join/">Join the server</a>,
  <a href="https://discord.bonk-os.app/developers/">API and feeds</a>
</p>

<p align="center">
  <img src="docs/icons/gitlab.svg" width="16" height="16" valign="middle" alt="GitLab">&nbsp;Backup copy: <a href="https://gitlab.com/FantasmaGlad/BonkDiscordWeb">gitlab.com/FantasmaGlad/BonkDiscordWeb</a>
</p>

<p align="center">
  <a href="https://github.com/FantasmaGlad/BonkDiscordWeb/actions/workflows/site.yml"><img src="https://github.com/FantasmaGlad/BonkDiscordWeb/actions/workflows/site.yml/badge.svg?branch=main" alt="Site"></a>
</p>

## Build

Static pages, written by React and TypeScript from the read-only JSON of the bot, `https://bot.bonk-os.app`. An answer that is absent or has another form stops the build, which names the field.

```bash
pnpm install --frozen-lockfile
pnpm lint
pnpm test
pnpm build
```

`pnpm test` opens the pages in Google Chrome, or in the program that `CHROME` names. `pnpm build` writes `dist/` from the versioned reading, `src/snapshot/sample.json`. `pnpm snapshot` reads the bot into `snapshot.json`, and `pnpm build snapshot.json` builds from it. The site is published again when that reading or the commit changes, once the tests pass.

## License

MIT: [LICENSE](LICENSE). The name and logo of Bonk are reserved. The logos in `docs/icons/` belong to their owners.

Report a vulnerability as described in [SECURITY.md](docs/SECURITY.md). Contributions: [CONTRIBUTING.md](docs/CONTRIBUTING.md). Conduct: [CODE_OF_CONDUCT.md](docs/CODE_OF_CONDUCT.md).

## Related

| Repository                                                                                                                                                                                      | Website                                                        | Content               |
| :---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :------------------------------------------------------------- | :-------------------- |
| <img src="docs/icons/bonk.png" width="20" height="20" valign="middle" alt="Bonk">&nbsp;**[Bonk](https://github.com/FantasmaGlad/Bonk)**                                                         |                                                                | application           |
| <img src="docs/icons/bonk.png" width="20" height="20" valign="middle" alt="BonkWeb">&nbsp;**[BonkWeb](https://github.com/FantasmaGlad/BonkWeb)**                                                | [bonk-os.app](https://bonk-os.app)                             | website               |
| <img src="docs/icons/bonk.png" width="20" height="20" valign="middle" alt="bonk-catalog">&nbsp;**[bonk-catalog](https://github.com/FantasmaGlad/bonk-catalog)**                                 | [catalog.bonk-os.app](https://catalog.bonk-os.app)             | image catalog         |
| <img src="docs/icons/linux.svg" width="20" height="20" valign="middle" alt="bonk-packages">&nbsp;**[bonk-packages](https://github.com/FantasmaGlad/bonk-packages)**                             | [packages.bonk-os.app](https://packages.bonk-os.app)           | package repositories  |
| <img src="docs/icons/homebrew.svg" width="20" height="20" valign="middle" alt="homebrew-bonk">&nbsp;**[homebrew-bonk](https://github.com/FantasmaGlad/homebrew-bonk)**                          | [packages.bonk-os.app](https://packages.bonk-os.app/#homebrew) | Homebrew tap          |
| <img src="docs/icons/gentoo.svg" width="20" height="20" valign="middle" alt="bonk-overlay">&nbsp;**[bonk-overlay](https://github.com/FantasmaGlad/bonk-overlay)**                               | [packages.bonk-os.app](https://packages.bonk-os.app/#portage)  | Gentoo overlay        |
| <img src="docs/icons/bonk.png" width="20" height="20" valign="middle" alt="bonk-security">&nbsp;**[bonk-security](https://github.com/FantasmaGlad/bonk-security)**                              | [security.bonk-os.app](https://security.bonk-os.app)           | security site         |
| <img src="docs/icons/bonk-collaboration.png" width="20" height="20" valign="middle" alt="bonk-collaboration">&nbsp;**[bonk-collaboration](https://github.com/FantasmaGlad/bonk-collaboration)** | [docs.bonk-os.app](https://docs.bonk-os.app)                   | project documentation |
| <img src="docs/icons/discord.svg" width="20" height="20" valign="middle" alt="BonkDiscord">&nbsp;**[BonkDiscord](https://github.com/FantasmaGlad/BonkDiscord)**                                 |                                                                | Discord bot           |
| <img src="docs/icons/discord.svg" width="20" height="20" valign="middle" alt="BonkDiscordWeb">&nbsp;**[BonkDiscordWeb](https://github.com/FantasmaGlad/BonkDiscordWeb)**                        | [discord.bonk-os.app](https://discord.bonk-os.app)             | Discord bot website   |
