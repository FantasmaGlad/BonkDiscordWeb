// SPDX-License-Identifier: MIT
// SPDX-FileCopyrightText: 2026 FantasmaGlad

// @vitest-environment jsdom

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { built } from "../pages/built.testing.ts";
import { sample } from "../snapshot/snapshot.ts";
import { asked } from "./asked.ts";
import { refresh } from "./refresh.ts";
import type { Settings } from "./settings.ts";

const SITE = built();
const SAMPLE = sample();
const HOSTILE = `<img src=x onerror="alert(1)">'&`;
const [latest] = SAMPLE.changes.publications;
const NEXT = (latest?.sequence ?? 0) + 3600;

const main = () => document.querySelector("main") as HTMLElement;
const note = () => document.querySelector('[role="status"]')?.textContent;

function open(path: string, search = ""): void {
  const html = SITE.find((page) => page.path === path)?.html ?? "";
  document.documentElement.innerHTML = html.replace(/^.*<html[^>]*>/s, "").replace("</html>", "");
  history.replaceState(null, "", `${path}${search}`);
}

function answer(value: unknown, status = 200) {
  const body = typeof value === "string" ? value : JSON.stringify(value);
  const fake = vi.fn(
    async (_address: string, _options: RequestInit) => new Response(body, { status }),
  );
  vi.stubGlobal("fetch", fake);
  return fake;
}

beforeEach(() => {
  vi.spyOn(console, "warn").mockImplementation(() => {});
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("a page read again from the bot", () => {
  it.each([
    ["/", SAMPLE.status],
    ["/period/30d/", SAMPLE.status],
    ["/usage/", SAMPLE.status],
    ["/versions/", SAMPLE.status],
    ["/incidents/", SAMPLE.incidents],
  ])("%s is drawn as the build draws it", async (path, body) => {
    open(path);
    const before = main().innerHTML;
    const [dated] = before.match(/Read from the bot on [^<]*/) ?? [];
    answer(body);
    await refresh();
    expect(note()).toBe("Current state, read from the bot.");
    expect(main().innerHTML.replace(note() ?? "", dated ?? "")).toBe(before);
  });

  it("shows the parts, the counters and the chart of now", async () => {
    open("/");
    const [day, ...others] = SAMPLE.status.usage;
    const usage = [{ ...day, values: [...(day?.values ?? []).slice(1), 42] }, ...others];
    const parts = { ...SAMPLE.status.parts, github: false, storage: null };
    const ask = answer({ ...SAMPLE.status, parts, usage, commands_all_time: 1234 });
    await refresh();
    expect(ask.mock.calls[0]?.[0]).toBe("https://bot.bonk-os.app/api");
    expect(ask.mock.calls[0]?.[1].signal).toBeInstanceOf(AbortSignal);
    expect(main().textContent).toContain("GitHub ERROR");
    expect(main().textContent).toContain("Storage Not checked");
    expect(main().textContent).toContain("1,234");
    expect(document.querySelector(".chart text")?.namespaceURI).toBe("http://www.w3.org/2000/svg");
    expect(document.querySelector(".hidden tr:last-child td")?.textContent).toBe("42");
  });

  it("shows an incident that is still open", async () => {
    open("/incidents/");
    const incident = { part: "github", started: "2026-12-30T10:00:00Z", ended: null };
    answer({ ...SAMPLE.incidents, incidents: [...SAMPLE.incidents.incidents, incident] });
    await refresh();
    const first = document.querySelector("tbody tr");
    expect(first?.textContent).toBe("2026-12-30 10:00 UTCGitHubstill open");
  });
});

describe("the last reading stays, with its date", () => {
  const kept = "Last reading: 2026-12-30 09:27 UTC.";

  async function unchanged(said: string) {
    open("/");
    const chart = document.querySelector(".chart")?.outerHTML;
    await refresh();
    expect(note()).toBe(`${said} ${kept}`);
    expect(document.querySelector('[role="status"]')?.className).toContain("failure");
    expect(document.querySelector(".chart")?.outerHTML).toBe(chart);
  }

  it("when the bot does not answer, in time or at all", async () => {
    for (const error of [new TypeError("fetch failed"), new DOMException("slow", "TimeoutError")]) {
      vi.stubGlobal("fetch", vi.fn().mockRejectedValue(error));
      await unchanged("The bot does not answer.");
    }
    answer({ error: "closed" }, 503);
    await unchanged("The bot does not answer.");
  });

  it("when the answer has an unknown form", async () => {
    const { servers, ...others } = SAMPLE.status;
    expect(servers).toBeGreaterThan(0);
    for (const body of [{ ...SAMPLE.status, schema_version: 5 }, others, null, "<html>"]) {
      answer(body);
      await unchanged("The answer of the bot is not readable.");
    }
  });
});

describe("a publication newer than the site", () => {
  const changes = Array.from({ length: 7 }, (_, at) => ({
    kind: "added",
    title: at === 0 ? HOSTILE : `System ${at}`,
    arch: "x86_64",
  }));
  const announced = {
    ...SAMPLE.changes,
    publications: [{ sequence: NEXT, changes }, ...SAMPLE.changes.publications],
  };

  it("is drawn from the bot, page by page, as text", async () => {
    open("/catalog/", `?at=${NEXT}`);
    answer(announced);
    await refresh();
    expect(document.querySelector("h1")?.textContent).toBe("Catalog of 2026-12-30 03:47 UTC");
    expect(document.title).toBe("Catalog of 2026-12-30 03:47 UTC | Bonk on Discord");
    expect(document.querySelectorAll(".rows li")).toHaveLength(5);
    expect(document.querySelector(".rows strong")?.textContent).toBe(HOSTILE);
    expect(document.querySelector("main img")).toBeNull();
    const next = document.querySelector('a[rel="next"]')?.getAttribute("href");
    expect(next).toBe(`/catalog/?at=${NEXT}&page=2`);
    open("/catalog/", `?at=${NEXT}&page=2`);
    await refresh();
    expect(document.querySelectorAll(".rows li")).toHaveLength(2);
  });

  it("keeps the list when the bot does not know it", async () => {
    open("/catalog/", `?at=${NEXT + 1}`);
    const rows = document.querySelector(".rows")?.outerHTML;
    answer(announced);
    await refresh();
    expect(note()).toBe("Unknown publication. List of 2026-12-30 09:27 UTC.");
    expect(document.querySelector(".rows")?.outerHTML).toBe(rows);
  });

  it("leads to the page of the site once it is built, and asks nothing without a number", async () => {
    const settings = { view: "catalog", latest: NEXT, prefix: "/fr" } as Settings;
    expect(asked(settings, `?at=${NEXT}`)).toEqual({ moved: `/fr/catalog/${NEXT}/` });
    for (const search of ["", "?at=", "?at=-1", "?at=../x", "?at=1e9", `?at=${"9".repeat(30)}`]) {
      expect(asked(settings, search), search).toBeUndefined();
    }
    open("/catalog/");
    const ask = answer(announced);
    await refresh();
    expect(ask).not.toHaveBeenCalled();
  });
});

it("does nothing on a page that shows no state", async () => {
  open("/errors/");
  const ask = answer({});
  await refresh();
  expect(ask).not.toHaveBeenCalled();
});
