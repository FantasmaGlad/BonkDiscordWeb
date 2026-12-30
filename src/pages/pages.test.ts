// SPDX-License-Identifier: MIT
// SPDX-FileCopyrightText: 2026 FantasmaGlad

import { existsSync, readFileSync } from "node:fs";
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

describe("the map for crawlers", () => {
  it("lists every page to index, at its own address, and no other", () => {
    const root = sample().service.site;
    const listed = [...sitemap(root, SITE).matchAll(/<loc>([^<]*)<\/loc>/g)].map(([, at]) => at);
    const indexed = SITE.filter(
      ({ path, html }) =>
        !html.includes('content="noindex') &&
        html.includes(`rel="canonical" href="${root}${path}"`),
    );
    expect(listed).toEqual(indexed.map(({ path }) => `${root}${path}`));
    expect(listed).toContain(`${root}/errors/page/2/`);
    expect(listed).not.toContain(`${root}/period/7d/`);
    expect(listed).not.toContain(`${root}/404.html`);
    expect(listed).toContain(`${root}/cli/write/`);
    expect(listed, "no example").not.toContain(`${root}/cli/repair-gpt/`);
  });

  it("dates only the pages whose content has a date", () => {
    const { site } = sample().service;
    const xml = sitemap(site, SITE);
    const [latest] = sample().changes.publications;
    const dated = [...xml.matchAll(/<loc>([^<]*)<\/loc><lastmod>/g)].map(([, at]) => at);
    expect(dated.every((at) => at?.startsWith(`${site}/catalog/1`))).toBe(true);
    expect(xml).toContain(`/catalog/${latest?.sequence}/</loc><lastmod>2026-12-30T02:47:54Z<`);
  });
});

it("serves the site at the address the bot gives", () => {
  const { host } = new URL(sample().service.site);
  expect(readFileSync("public/CNAME", "utf8").trim()).toBe(host);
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
  const { incidents, changes, service, ...snapshot } = sample();
  const site = built({
    ...snapshot,
    incidents: { ...incidents, incidents: [] },
    changes: { ...changes, publications: [] },
    service: { ...service, invite: null, install: null },
  });
  const page = (path: string) => site.find((page) => page.path === path);
  expect(textOf(page("/incidents/")?.html ?? "")).toContain("No outage is recorded.");
  expect(textOf(page("/catalog/")?.html ?? "").join(" ")).toContain("No change is recorded.");
  expect(textOf(page("/join/")?.html ?? "")).toContain("No invitation is configured.");
  expect(page("/")?.html).not.toMatch(/class="button[ "]/);
  expect([page("/incidents/")?.page.listed, page("/join/")?.page.listed]).toEqual([false, false]);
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
