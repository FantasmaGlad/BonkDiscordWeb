// SPDX-License-Identifier: MIT
// SPDX-FileCopyrightText: 2026 FantasmaGlad

import { existsSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { sitemap } from "../site/crawlers.ts";
import { sample } from "../snapshot/snapshot.ts";
import { EN } from "../texts/en.ts";
import { LANGUAGES } from "../texts/languages.ts";
import { built, textOf } from "./built.testing.ts";
import expected from "./expected.json" with { type: "json" };

const SITE = built();
const GENERATED = ["/style.css", "/live.js"];
const HOSTILE = `</script><img src=x onerror="alert(1)">'&`;

const readingOf = (lines: string[]) => lines.filter((line) => /^Read from the bot on /.test(line));

describe("every page", () => {
  it.each(Object.entries(expected))("%s says what is expected", (path, lines) => {
    const page = SITE.find((page) => page.path === path);
    const said = textOf(page?.html ?? "");
    expect(readingOf(said)).toHaveLength(page?.page.live ? 1 : 0);
    expect(said.filter((line) => !readingOf(said).includes(line))).toEqual(lines);
  });

  it("has one title, one description and one address", () => {
    for (const { path, html } of SITE) {
      expect(html.match(/<h1>/g), path).toHaveLength(1);
      expect(html.match(/<title>/g), path).toHaveLength(1);
      expect(html.match(/<meta name="description"/g), path).toHaveLength(1);
      expect(html.match(/<link rel="canonical"/g), path).toHaveLength(1);
    }
  });

  it("leads only to pages and files of the site", () => {
    const paths = SITE.map(({ path }) => path);
    for (const { path, html } of SITE) {
      for (const [, address = ""] of html.matchAll(/ (?:href|src)="(\/[^"?#]*)/g)) {
        const known = paths.includes(address) || GENERATED.includes(address);
        expect(known || existsSync(`public${address}`), `${path}: ${address}`).toBe(true);
      }
    }
  });

  it("has no inline style and no script but the one of the site", () => {
    for (const { path, page, html } of SITE) {
      expect(html, path).not.toMatch(/<style| style=| on\w+="/);
      const scripts = html.match(/<script[^>]*>/g) ?? [];
      const live = page.live ? ['<script src="/live.js" defer="">'] : [];
      expect(scripts, path).toEqual([...live, '<script type="application/ld+json">']);
    }
  });

  it("shows the raw invitation on the page that joins the server alone", () => {
    const { invite } = sample().service;
    const shown = SITE.filter(({ html }) => html.includes(invite as string));
    expect(shown.map(({ path }) => path)).toEqual(["/join/"]);
  });
});

describe("the pages proposed to search engines", () => {
  const { site: root } = sample().service;
  const proposed = [...sitemap(root, SITE).matchAll(/<loc>([^<]*)<\/loc>/g)].map(([, at = ""]) =>
    at.slice(root.length),
  );
  const robotsOf = (html: string) => /<meta name="robots" content="([^"]*)"/.exec(html)?.[1];

  it("are the home, the reference, the API, the way in and the legal texts", () => {
    const { cli, examples } = sample();
    expect(proposed).toEqual([
      "/",
      "/join/",
      "/cli/",
      ...cli.commands
        .filter(({ command }) => examples.commands.some((played) => played.command === command))
        .map(({ command }) => `/cli/${command.replaceAll(" ", "-")}/`),
      "/errors/",
      ...cli.errors.map(({ code }) => `/errors/${code}/`),
      "/machines/",
      ...cli.machines.map(({ id }) => `/machines/${id}/`),
      "/discord/",
      "/developers/",
      "/terms/",
      "/privacy/",
    ]);
  });

  it("are the only ones to index; the others are followed and linked", () => {
    const linked = new Set(
      SITE.flatMap(({ html }) => [...html.matchAll(/ href="(\/[^"?#]*)/g)].map(([, at]) => at)),
    );
    for (const { path, html } of SITE.filter(({ path }) => !path.startsWith("/period/"))) {
      const indexed = proposed.includes(path);
      expect(robotsOf(html), path).toMatch(indexed ? /^index, follow/ : /^noindex, follow$/);
      expect(linked.has(path) || path === "/404.html", path).toBe(true);
    }
    const [latest] = sample().changes.publications;
    for (const path of ["/errors/page/2/", "/catalog/", `/catalog/${latest?.sequence}/`]) {
      expect(proposed, path).not.toContain(path);
      expect(linked.has(path), path).toBe(true);
    }
  });
});

it("says in two sentences what an error is and what to do", () => {
  const page = SITE.find(({ path }) => path === "/errors/E2001/");
  const said =
    "Bonk error E2001, exit code 3: Target refused by the safety filter. " +
    "See the reasons with `bonk debug filter <disk>`.";
  expect(page?.page.summary).toBe(said);
  expect(textOf(page?.html ?? "")).toContain("What to do");
  const short = SITE.find(({ path }) => path === "/errors/E1003/");
  expect(short?.page.summary).toMatch(
    / List the identifiers with `bonk list --all` and try again\.$/,
  );
  expect(textOf(short?.html ?? "")).not.toContain("What to do");
});

it("says first how fresh a page is, when it shows the state of the bot", () => {
  for (const { path, page, html } of SITE) {
    const [, after = ""] = html.split(/<div class="title"[^>]*>.*?<\/div>/s);
    const first = after.startsWith('<p class="note" role="status"');
    expect(first, path).toBe(page.live !== undefined);
  }
});

it("lets the keyboard scroll every output", () => {
  const outputs = SITE.flatMap(({ html }) => html.match(/<pre[^>]*>/g) ?? []);
  expect(outputs.length).toBeGreaterThan(sample().examples.commands.length);
  for (const output of outputs) expect(output).toContain('tabindex="0"');
});

it("marks the page shown, and its section from a page below", () => {
  const marks = (path: string) =>
    [
      ...(SITE.find((page) => page.path === path)?.html ?? "").matchAll(
        /<a href="([^"]*)" aria-current="(\w+)"/g,
      ),
    ].map(([, to, mark]) => `${to} ${mark}`);
  expect(marks("/errors/")).toEqual(["/errors/ page"]);
  expect(marks("/errors/page/2/")).toEqual(["/errors/ true"]);
  expect(marks("/errors/E1003/")).toEqual(["/errors/ true"]);
  expect(marks("/")).toEqual(["/ page", "/ true"]);
  expect(marks("/period/7d/")).toEqual(["/ true", "/period/7d/ true"]);
  expect(marks("/terms/")).toEqual(["/terms/ page"]);
});

it("escapes the texts of the bot in every page", () => {
  const { cli, examples, changes, ...snapshot } = structuredClone(sample());
  for (const code of cli.errors)
    Object.assign(code, { title: HOSTILE, remedy: HOSTILE, causes: [HOSTILE] });
  for (const known of [...cli.commands, ...cli.machines, ...cli.discord]) known.summary = HOSTILE;
  for (const machine of cli.machines) machine.title = HOSTILE;
  for (const command of cli.commands) command.help = `Usage: ${HOSTILE}`;
  for (const command of cli.discord) command.options = [[HOSTILE, HOSTILE]];
  cli.samples = [HOSTILE];
  for (const played of examples.commands) played.transcript = HOSTILE;
  for (const change of changes.publications.flatMap(({ changes }) => changes)) {
    Object.assign(change, { title: HOSTILE, arch: HOSTILE, before: HOSTILE, after: HOSTILE });
  }
  const site = built({ ...snapshot, cli, examples, changes });
  for (const { path, html } of site) {
    expect(html, path).not.toContain("<img src=x");
  }
  expect(textOf(site.find(({ path }) => path === "/errors/E1003/")?.html ?? "")).toContain(HOSTILE);
});

it("says that nothing is recorded or configured", () => {
  const { incidents, service, ...snapshot } = sample();
  const site = built({
    ...snapshot,
    incidents: { ...incidents, incidents: [] },
    service: { ...service, invite: null, install: null },
  });
  const page = (path: string) => site.find((page) => page.path === path);
  expect(textOf(page("/incidents/")?.html ?? "")).toContain("No outage is recorded.");
  expect(textOf(page("/join/")?.html ?? "")).toContain("No invitation is configured.");
  expect(page("/")?.html).not.toMatch(/class="button[ "]/);
  expect(page("/join/")?.html).toContain('content="noindex, follow"');
});

it("gives a second language its addresses, its links and its alternates", () => {
  const french = { code: "fr", tag: "fr", locale: "fr_FR", name: "Français", text: EN };
  const site = built(sample(), [...LANGUAGES, french]);
  const page = site.find(({ path }) => path === "/fr/errors/")?.html ?? "";
  expect(site).toHaveLength(SITE.length * 2);
  expect(page).toContain('<html lang="fr">');
  expect(page).toContain('<link rel="canonical" href="https://discord.bonk-os.app/fr/errors/"/>');
  expect(page).toContain('hrefLang="en" href="https://discord.bonk-os.app/errors/"/>');
  expect(page).toContain('hrefLang="x-default" href="https://discord.bonk-os.app/errors/"/>');
  expect(page).toContain('<a href="/errors/" lang="en" hrefLang="en">English</a>');
  expect(page).toContain('<a rel="next" href="/fr/errors/page/2/"');
  const own = [...page.matchAll(/<a (?![^>]*lang=)[^>]*href="(\/[^"]*)"/g)].map(([, at]) => at);
  expect(own.filter((at) => !at?.startsWith("/fr/"))).toEqual([]);
});
