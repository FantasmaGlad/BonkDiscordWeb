// SPDX-License-Identifier: MIT
// SPDX-FileCopyrightText: 2026 FantasmaGlad

export const EN = {
  name: "Bonk on Discord",
  brand: "on Discord",
  image: "Bonk on Discord",
  navigation: {
    main: "Main",
    sections: "All sections",
    more: "More pages",
    languages: "Languages",
  },
  links: {
    status: "Status",
    commands: "Commands",
    errors: "Errors",
    machines: "Machines",
    catalog: "Catalog",
    usage: "Usage",
    incidents: "Incidents",
    versions: "Versions",
    join: "Join the server",
    bonkCommands: "Bonk commands",
    errorCodes: "Error codes",
    simulatedMachines: "Simulated machines",
    botCommands: "Bot commands",
    catalogChanges: "Catalog changes",
    website: "Website",
    systems: "Systems",
    documentation: "Documentation",
    packages: "Packages",
    security: "Security",
    developers: "API and feeds",
    terms: "Terms",
    privacy: "Privacy",
    map: "All pages",
  },
  sections: { service: "Service", reference: "Reference", bonk: "Bonk", site: "This site" },
  feeds: { catalog: "Catalog changes", incidents: "Incidents" },
  live: {
    reading: {
      read: "Read from the bot on {when}.",
      current: "Current state, read from the bot on {when}.",
      silent: "The bot does not answer. Last reading: {when}.",
      limited: "Too many requests, the bot is asked again later. Last reading: {when}.",
      unknown: "The answer of the bot is not readable. Last reading: {when}.",
      unpublished: "Unknown publication. List of {when}.",
    },
    noData: "no data",
    partsLabel: "Parts of the service",
    parts: {
      discord: "Discord",
      simulation: "Simulation",
      catalog: "Catalog",
      github: "GitHub",
      storage: "Storage",
    },
    states: { ok: "OK", error: "ERROR", unchecked: "Not checked" },
    facts: {
      servers: "Servers",
      commands: "Commands, all time",
      available: "Available, 30 days",
      answers: "Answer time, p50, p99",
      catalog: "Catalog published",
      images: "Images, dead links",
    },
    chart: {
      label: "Commands in the last {period}",
      caption: "Commands per {unit}, {total} in {period}",
      axis: "Time, UTC",
      from: "From",
      commands: "Commands",
      hour: "hour",
      day: "day",
      hours: "{count} hours",
      days: "{count} days",
    },
    usage: {
      one: "{count} command since {since}.",
      many: "{count} commands since {since}.",
      command: "Command",
      uses: "Uses, all time",
    },
    versions: {
      bot: "Bot",
      since: "Running since",
      botHash: "SHA-256 of the bot",
      bonk: "Simulated Bonk",
      bonkHash: "SHA-256 of Bonk",
      catalog: "Catalog",
      expires: "Catalog valid until",
    },
    incidents: {
      start: "Start",
      part: "Part",
      duration: "Duration",
      none: "No outage is recorded.",
      open: "still open",
      minutes: "{minutes} min",
      hours: "{hours} h {minutes} min",
    },
    catalog: {
      title: "Catalog changes",
      of: "Catalog of {when}",
      moved: ", from {before} to {after}",
      every: "every architecture",
    },
    kinds: {
      system_added: "New systems",
      system_removed: "Systems removed",
      version: "New versions",
      hash: "Files replaced by their publisher, same version",
      address: "Links moved",
      channel: "Support changed",
      added: "New images",
      removed: "Images removed",
      offered: "Downloads added",
      withdrawn: "Downloads withdrawn",
      link_down: "Links that stopped answering",
      link_back: "Links that answer again",
    },
    pager: {
      label: "Pages",
      previous: "Previous",
      next: "Next",
      place: "{number} of {pages}",
      suffix: ", page {number}",
      summary: "Page {number} of {pages}.",
    },
  },
  status: {
    summary:
      "The Bonk Discord bot runs Bonk commands on simulated machines, checks images against the signed catalog and explains error codes.",
    install: "Add to your server",
    join: "Join the server",
    period: "Period",
  },
  usage: {
    title: "Usage",
    summary:
      "The commands sent to the bot, counted without their authors. The most used come first.",
  },
  versions: {
    title: "Versions",
    summary: "The running bot, the Bonk program it simulates and the signed catalog it reads.",
  },
  incidents: {
    title: "Incidents",
    summary:
      "Outages of {minutes} minutes or more, recorded by the service, latest first. Times are in UTC.",
  },
  catalog: {
    summary:
      "The publications of the signed Bonk catalog that changed a version, a link, a hash or a system, latest first.",
  },
  commands: {
    title: "Bonk commands",
    summary:
      "The commands of Bonk {version}. Those with an example show its output and exit code on a simulated machine.",
    refused: "Refused by the bot: {commands}.",
    one: "`{title}`: {summary}",
    none: "This page has no example.",
    more: "Every option: [command reference on bonk-os.app](reference). On Discord: `/run`.",
  },
  played: {
    endings: {
      exit: "Exit code {code}.",
      output: "Stopped at the output limit.",
      resource: "Stopped by a resource limit.",
    },
    machine: "{ending} Run on the simulated machine [{machine}](machine).",
  },
  errors: {
    title: "Error codes",
    summary: "The error codes of Bonk, with their causes, their exit codes and what to do.",
    one: "{code}: {title}",
    oneSummary: "Bonk error {code}, exit code {exit}: {title}. {remedy}",
    advice: "Causes and remedy",
    causes: "Likely causes",
    remedy: "What to do",
    more: "In a terminal: `bonk explain {code}`.",
  },
  machines: {
    title: "Simulated machines",
    summary:
      "The simulated computers that run the commands sent to the bot. No real disk is read or written.",
    files: "Files on each machine: {files}.",
    one: "A simulated machine of the Bonk Discord bot: {summary}.",
  },
  discord: {
    title: "Bot commands",
    summary:
      "The commands of the Bonk Discord bot. On a message, the menu Apps runs its commands, explains its error codes or checks its hashes.",
  },
  join: {
    title: "Join the Bonk server",
    summary:
      "The Discord server of Bonk: help with a drive that does not boot, changes of the signed catalog, releases, and a bot that runs Bonk commands on simulated machines.",
    open: "Open Discord",
    invitation: "Invitation: `{invite}`",
    none: "No invitation is configured.",
  },
  map: {
    title: "All pages",
    summary: "The sections of this site, and the other Bonk sites.",
  },
  missing: { title: "Not found", summary: "No page has this address." },
  developers: {
    title: "API and feeds",
    summary:
      "Read-only JSON, Atom feeds and three badges. No key; {burst} requests at once, then {perMinute} per minute.",
    base: "Every address starts with `{base}`.",
    address: "Address",
    content: "Content",
    rows: {
      state: "state, versions, latency, usage; links, limits",
      images: "images, by `system`, `arch`, `type`, `desktop`, `use`, `max_gb`, `text`, `page`",
      hash: "official, expired, former or unknown",
      changes: "changes of the catalog, by `page`",
      incidents: "recorded outages",
      ping: "200 when the bot is connected to Discord, else 503",
      reference: "commands, machines, error codes; examples with their output",
      feeds: "feeds",
      badges: "badges: state, commands, servers",
    },
  },
  terms: {
    title: "Terms of service",
    summary: "Conditions of use of the Bonk Discord bot.",
    parts: [
      {
        title: "Service",
        text: [
          "The bot runs Bonk commands on simulated machines, explains error codes, reads the signed catalog, shows public data of GitHub and sends private messages about the systems a member follows. It serves any Discord server that adds it, and any account that installs it. It is provided without charge and without warranty, under the [MIT license](license).",
          "These terms are effective from 2026-12-27.",
        ],
      },
      {
        title: "Use",
        text: [
          "A command never writes to a real disk. Its result describes a simulated machine, not the computer of the person who asks.",
          "Who manages a server chooses, with `/setup`, what the bot announces there and which role it notifies. Commands are limited per member and per server. Attempts to leave the simulated machine, to overload the service or to use it against others end the access to it, for a member or a server. A vulnerability is reported as described on [security.bonk-os.app](security).",
        ],
      },
      {
        title: "Catalog",
        text: [
          "The images and hashes come from their publishers, through the signed Bonk catalog.",
          "The hash of a replaced file is reported as old, and another hash under a known file name as different. Any other hash is unknown, which says nothing about the file. A catalog past its date confirms no hash.",
        ],
      },
      {
        title: "Other rules",
        text: ["The [terms of Discord](discord) and the rules of the server apply as well."],
      },
      {
        title: "Changes and contact",
        text: [
          "A change of these terms is published on this page with its date.",
          "Contact: `support@bonk-os.app`",
        ],
      },
    ],
  },
  privacy: {
    title: "Privacy policy",
    summary: "What the Bonk Discord bot reads, and what it keeps.",
    parts: [
      {
        title: "What the bot reads",
        text: [
          "The commands sent to it, the messages that mention it, and the message chosen with one of its menu commands.",
          "A file sent with `/diagnose` or `/hash` is read in memory to write the answer, and is not kept. The answer to `/diagnose` is shown to its author alone.",
          "This policy is effective from 2027-01-02.",
        ],
      },
      {
        title: "Other messages",
        text: [
          "Discord gives the bot the text of the messages of every channel it can read. The bot checks whether a message begins with its mention. On any server but the Bonk server, it looks no further and discards the text.",
          "On the Bonk server, it also looks for an error code, and explains it in the help channels alone. To explain it once, it reads the latest messages there again. This text is kept in no file and no log.",
        ],
      },
      {
        title: "Claimed issues",
        text: [
          "For a member who claims an issue on the Bonk server, the bot writes their identifier and the end date in the post of the issue, on Discord. This is removed when the claim is released or ends, after 14 days, or when the issue closes or is no longer offered. The bot also has it in memory, never on disk.",
          "The reminder before the end, and the notice of the end, name the member and stay in the thread.",
        ],
      },
      {
        title: "What it counts",
        text: [
          "The number of uses of each command, per hour for 90 days and in total since the start, and the time answers took, for 30 days, without the member, the server or the text of the command. The number of servers is public, without their names.",
          "The commands and the output of recent simulations stay in memory, without their author, until they are replaced or the service restarts. The identifiers of the members and servers that use the bot, and of the members who write an error code on the Bonk server, stay in memory to limit their number.",
        ],
      },
      {
        title: "Servers",
        text: [
          "For a server set up with `/setup`, the bot keeps its identifier, the language of its announcements, and for each announcement the subject, the channel, the role and the systems.",
          "This is erased from `/setup` at once, or 30 days after the bot leaves the server.",
        ],
      },
      {
        title: "Followed systems",
        text: [
          "For a member who uses `/follow`, the bot keeps their identifier, their language, the systems and the architectures they follow, to send them private messages.",
          "This is erased by `/unfollow`, or when Discord can no longer deliver a message to them.",
        ],
      },
      {
        title: "Copies and this website",
        text: [
          "The database is copied each day on the same machine, and the seven latest copies are kept: what is erased leaves the last copy after seven days.",
          "This website has no cookie, no storage and no audience measurement. Its status, usage, versions and incidents pages, and an announced catalog page, ask `bot.bonk-os.app` for the current state from the browser, with a script of this site. The bot recognises a visitor in memory, by a digest of their address, to limit the number of requests, and never writes it to disk.",
        ],
      },
      {
        title: "Third parties and requests",
        text: [
          "Requests pass through Discord and Cloudflare, and the pages of this website are served by [GitHub](host), under their own policies. `/issue` asks GitHub for the public issue, without naming the member. No data is sold, used for advertising or given to anyone else.",
          "To read or erase a record, write to `support@bonk-os.app` from an address that lets the Discord account be confirmed.",
        ],
      },
    ],
  },
};

export type Text = typeof EN;
