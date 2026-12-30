// SPDX-License-Identifier: MIT
// SPDX-FileCopyrightText: 2026 FantasmaGlad

// @vitest-environment jsdom

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { takenAt } from "../contract/status.ts";
import { built } from "../pages/built.testing.ts";
import { stamp } from "../site/moment.ts";
import { sample } from "../snapshot/snapshot.ts";
import { asked } from "./asked.ts";
import type { Settings } from "./settings.ts";
import { watch } from "./watch.ts";

const SITE = built();
const SAMPLE = sample();
const HOSTILE = `<img src=x onerror="alert(1)">'&`;
const [latest] = SAMPLE.changes.publications;
const NEXT = (latest?.sequence ?? 0) + 3600;
const TAKEN = takenAt(SAMPLE.status);
const NOW = TAKEN + 7200;
const MINUTE = 60_000;

const main = () => document.querySelector("main") as HTMLElement;
const note = () => document.querySelector('[role="status"]')?.textContent;

function open(path: string, search = ""): void {
  const html = SITE.find((page) => page.path === path)?.html ?? "";
  document.documentElement.innerHTML = html.replace(/^.*<html[^>]*>/s, "").replace("</html>", "");
  history.replaceState(null, "", `${path}${search}`);
}

let stop: () => void = () => {};

async function opened(): Promise<void> {
  stop();
  stop = await watch();
}

function hide(hidden: boolean): void {
  vi.spyOn(document, "hidden", "get").mockReturnValue(hidden);
  document.dispatchEvent(new Event("visibilitychange"));
}

const partsShown = () =>
  [...document.querySelectorAll(".parts strong")].map(({ textContent }) => textContent);

function answer(value: unknown, status = 200, headers: Record<string, string> = {}) {
  const body = typeof value === "string" ? value : JSON.stringify(value);
  const fake = vi.fn(
    async (_address: string, _options: RequestInit) => new Response(body, { status, headers }),
  );
  vi.stubGlobal("fetch", fake);
  return fake;
}

beforeEach(() => {
  vi.useFakeTimers({ now: NOW * 1000 });
  vi.spyOn(console, "warn").mockImplementation(() => {});
});

afterEach(() => {
  stop();
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("a page read again from the bot", () => {
  it.each([
    ["/", SAMPLE.status, TAKEN],
    ["/period/30d/", SAMPLE.status, TAKEN],
    ["/usage/", SAMPLE.status, TAKEN],
    ["/versions/", SAMPLE.status, TAKEN],
    ["/incidents/", SAMPLE.incidents, NOW],
  ])("%s is drawn as the build draws it, with the time of the reading", async (path, body, at) => {
    open(path);
    const before = main().innerHTML;
    const [dated] = before.match(/Read from the bot on [^<]*/) ?? [];
    answer(body);
    await opened();
    expect(note()).toBe(`Current state, read from the bot on ${stamp(at)}.`);
    expect(main().innerHTML.replace(note() ?? "", dated ?? "")).toBe(before);
  });

  it("shows the parts, the counters and the chart of now", async () => {
    open("/");
    const [day, ...others] = SAMPLE.status.usage;
    const usage = [{ ...day, values: [...(day?.values ?? []).slice(1), 42] }, ...others];
    const parts = { ...SAMPLE.status.parts, github: false, storage: null };
    const ask = answer({ ...SAMPLE.status, parts, usage, commands_all_time: 1234 });
    const patience = vi.spyOn(AbortSignal, "timeout");
    await opened();
    expect(ask.mock.calls[0]?.[0]).toBe("https://bot.bonk-os.app/api");
    expect(ask.mock.calls[0]?.[1].signal).toBeInstanceOf(AbortSignal);
    expect(ask.mock.calls[0]?.[1]).toMatchObject({ cache: "no-store", credentials: "omit" });
    expect(patience.mock.calls[0]?.[0]).toBeGreaterThanOrEqual(3000);
    expect(patience.mock.calls[0]?.[0]).toBeLessThanOrEqual(20_000);
    expect(main().textContent).toContain("GitHub ERROR");
    expect(document.querySelector(".parts .error")?.textContent).toBe("GitHub ERROR");
    expect(document.querySelectorAll(".parts .ok")).toHaveLength(3);
    expect(main().textContent).toContain("Storage Not checked");
    expect(main().textContent).toContain("1,234");
    expect(document.querySelector(".chart text")?.namespaceURI).toBe("http://www.w3.org/2000/svg");
    expect(document.querySelector(".hidden tr:last-child td")?.textContent).toBe("42");
  });

  it("shows an incident that is still open", async () => {
    open("/incidents/");
    const incident = { part: "github", started: "2026-12-30T10:00:00Z", ended: null };
    answer({ ...SAMPLE.incidents, incidents: [...SAMPLE.incidents.incidents, incident] });
    await opened();
    const first = document.querySelector("tbody tr");
    expect(first?.textContent).toBe("2026-12-30 10:00 UTCGitHubstill open");
  });
});

describe("without a new reading", () => {
  const kept = `Last reading: ${stamp(TAKEN)}.`;
  const UNCHECKED = Array(5).fill("Not checked");

  async function unchanged(said: string) {
    open("/");
    const chart = document.querySelector(".chart")?.outerHTML;
    expect(partsShown()).not.toEqual(UNCHECKED);
    await opened();
    expect(note()).toBe(`${said} ${kept}`);
    expect(document.querySelector('[role="status"]')?.className).toContain("failure");
    expect(partsShown()).toEqual(UNCHECKED);
    expect(document.querySelectorAll(".parts .ok, .parts .error")).toHaveLength(0);
    expect(document.querySelector(".chart")?.outerHTML).toBe(chart);
  }

  it("says that the bot does not answer, in time or at all", async () => {
    for (const error of [new TypeError("fetch failed"), new DOMException("slow", "TimeoutError")]) {
      vi.stubGlobal("fetch", vi.fn().mockRejectedValue(error));
      await unchanged("The bot does not answer.");
    }
    answer({ error: "closed" }, 503);
    await unchanged("The bot does not answer.");
  });

  it("says that the answer has an unknown form, or no end", async () => {
    const { servers, ...others } = SAMPLE.status;
    expect(servers).toBeGreaterThan(0);
    const endless = JSON.stringify(SAMPLE.status) + " ".repeat(2 ** 20);
    for (const body of [{ ...SAMPLE.status, schema_version: 5 }, others, null, "<html>", endless]) {
      answer(body);
      await unchanged("The answer of the bot is not readable.");
    }
  });

  it("says that the requests are limited", async () => {
    answer({ error: "too many requests" }, 429, { "retry-after": "5" });
    await unchanged("Too many requests, the bot is asked again later.");
  });
});

describe("a page that stays open", () => {
  it("reads the state each minute, and dates the last reading", async () => {
    open("/");
    const first = answer(SAMPLE.status);
    await opened();
    const later = { ...SAMPLE.status, uptime_seconds: SAMPLE.status.uptime_seconds + 60 };
    const ask = answer({ ...later, servers: 77 });
    await vi.advanceTimersByTimeAsync(MINUTE - 1);
    expect([first.mock.calls.length, ask.mock.calls.length]).toEqual([1, 0]);
    await vi.advanceTimersByTimeAsync(1);
    expect(note()).toBe(`Current state, read from the bot on ${stamp(TAKEN + 60)}.`);
    expect(main().textContent).toContain("77");
    answer({}, 503);
    await vi.advanceTimersByTimeAsync(MINUTE);
    expect(note()).toBe(`The bot does not answer. Last reading: ${stamp(TAKEN + 60)}.`);
    expect(partsShown()).toContain("Not checked");
    answer(later);
    await vi.advanceTimersByTimeAsync(MINUTE);
    expect(partsShown()).not.toContain("Not checked");
  });

  it("asks nothing while it is hidden, and reads as soon as it is shown", async () => {
    open("/");
    const ask = answer(SAMPLE.status);
    await opened();
    hide(true);
    await vi.advanceTimersByTimeAsync(10 * MINUTE);
    expect(ask).toHaveBeenCalledTimes(1);
    hide(false);
    await vi.advanceTimersByTimeAsync(0);
    expect(ask).toHaveBeenCalledTimes(2);
    await vi.advanceTimersByTimeAsync(MINUTE);
    expect(ask).toHaveBeenCalledTimes(3);
  });

  it("waits for the delay of a refusal, even when it is shown again", async () => {
    for (const [delay, minutes] of [
      ["300", 5],
      ["5", 1],
      ["Wed, 21 Oct 2026 07:28:00 GMT", 1],
    ] as const) {
      open("/");
      const ask = answer({}, 429, { "retry-after": delay });
      await opened();
      await vi.advanceTimersByTimeAsync(minutes * MINUTE - 1);
      expect(ask, delay).toHaveBeenCalledTimes(1);
      await vi.advanceTimersByTimeAsync(1);
      expect(ask, delay).toHaveBeenCalledTimes(2);
    }
    const ask = answer({}, 429, { "retry-after": "300" });
    await opened();
    hide(true);
    hide(false);
    await vi.advanceTimersByTimeAsync(MINUTE);
    expect(ask).toHaveBeenCalledTimes(1);
  });

  it("is announced to a screen reader when a reading fails, not at each reading", async () => {
    open("/");
    answer(SAMPLE.status);
    await opened();
    const live = () => document.querySelector('[role="status"]')?.getAttribute("aria-live");
    expect(live()).toBe("off");
    answer({}, 503);
    await vi.advanceTimersByTimeAsync(MINUTE);
    expect(live()).toBe("polite");
  });

  it("keeps the elements that did not change", async () => {
    open("/");
    answer(SAMPLE.status);
    await opened();
    const figure = document.querySelector(".chart figcaption");
    await vi.advanceTimersByTimeAsync(MINUTE);
    expect(document.querySelector(".chart figcaption")).toBe(figure);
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
    const ask = answer(announced);
    await opened();
    await vi.advanceTimersByTimeAsync(MINUTE);
    expect(ask).toHaveBeenCalledTimes(1);
    expect(document.querySelector("h1")?.textContent).toBe(`Catalog of ${stamp(NEXT)}`);
    expect(document.title).toBe(`Catalog of ${stamp(NEXT)} | Bonk on Discord`);
    expect(document.querySelectorAll(".rows li")).toHaveLength(4);
    expect(document.querySelector(".rows strong")?.textContent).toBe(HOSTILE);
    expect(document.querySelector("main img")).toBeNull();
    const next = document.querySelector('a[rel="next"]')?.getAttribute("href");
    expect(next).toBe(`/catalog/?at=${NEXT}&page=2`);
    open("/catalog/", `?at=${NEXT}&page=2`);
    await opened();
    expect(document.querySelectorAll(".rows li")).toHaveLength(3);
  });

  it("keeps the list when the bot does not know it", async () => {
    open("/catalog/", `?at=${NEXT + 1}`);
    const rows = document.querySelector(".rows")?.outerHTML;
    answer(announced);
    await opened();
    expect(note()).toBe(`Unknown publication. List of ${stamp(TAKEN)}.`);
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
    await opened();
    expect(ask).not.toHaveBeenCalled();
  });
});

it("does nothing on a page that shows no state", async () => {
  open("/errors/");
  const ask = answer({});
  await opened();
  expect(ask).not.toHaveBeenCalled();
});
