// SPDX-License-Identifier: MIT
// SPDX-FileCopyrightText: 2026 FantasmaGlad

export const BOT = "https://bot.bonk-os.app";
export const LICENSE = "https://github.com/FantasmaGlad/BonkDiscord/blob/main/LICENSE";
export const DISCORD_TERMS = "https://discord.com/terms";
export const HOST_POLICY =
  "https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement";

export const BONK = {
  site: "https://bonk-os.app/",
  logo: "https://bonk-os.app/logo.png",
  systems: "https://bonk-os.app/images/",
  commands: "https://bonk-os.app/commands/",
  documentation: "https://docs.bonk-os.app/",
  packages: "https://packages.bonk-os.app/",
  security: "https://security.bonk-os.app/",
} as const;

export const PATHS = {
  status: "/",
  periods: "/period/",
  usage: "/usage/",
  incidents: "/incidents/",
  versions: "/versions/",
  join: "/join/",
  commands: "/cli/",
  errors: "/errors/",
  machines: "/machines/",
  discord: "/discord/",
  catalog: "/catalog/",
  developers: "/developers/",
  terms: "/terms/",
  privacy: "/privacy/",
  map: "/map/",
  missing: "/404.html",
} as const;

export const MAIN = [
  { to: PATHS.status, label: "status" },
  { to: PATHS.commands, label: "commands" },
  { to: PATHS.errors, label: "errors" },
  { to: PATHS.machines, label: "machines" },
  { to: PATHS.catalog, label: "catalog" },
] as const;

export const SECTIONS = [
  {
    title: "service",
    links: [
      { to: PATHS.status, label: "status" },
      { to: PATHS.usage, label: "usage" },
      { to: PATHS.incidents, label: "incidents" },
      { to: PATHS.versions, label: "versions" },
      { to: PATHS.join, label: "join" },
    ],
  },
  {
    title: "reference",
    links: [
      { to: PATHS.commands, label: "bonkCommands" },
      { to: PATHS.errors, label: "errorCodes" },
      { to: PATHS.machines, label: "simulatedMachines" },
      { to: PATHS.discord, label: "botCommands" },
      { to: PATHS.catalog, label: "catalogChanges" },
    ],
  },
  {
    title: "bonk",
    links: [
      { to: BONK.site, label: "website" },
      { to: BONK.systems, label: "systems" },
      { to: BONK.documentation, label: "documentation" },
      { to: BONK.packages, label: "packages" },
      { to: BONK.security, label: "security" },
    ],
  },
  {
    title: "site",
    links: [
      { to: PATHS.developers, label: "developers" },
      { to: PATHS.terms, label: "terms" },
      { to: PATHS.privacy, label: "privacy" },
      { to: PATHS.map, label: "map" },
    ],
  },
] as const;

export const SHORT = [
  { to: PATHS.discord, label: "botCommands" },
  { to: PATHS.terms, label: "terms" },
  { to: PATHS.privacy, label: "privacy" },
  { to: PATHS.map, label: "map" },
] as const;

export type Link = (typeof SECTIONS)[number]["links"][number] | (typeof MAIN)[number];
