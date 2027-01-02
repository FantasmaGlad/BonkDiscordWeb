// SPDX-License-Identifier: MIT
// SPDX-FileCopyrightText: 2026 FantasmaGlad

import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { takenAt } from "../contract/status.ts";
import { sample } from "./snapshot.ts";

const pauses = vi.hoisted(() => [] as number[]);
vi.mock("node:timers/promises", () => ({
  setTimeout: async (pause: number) => {
    pauses.push(pause);
  },
}));

const YEAR = 365 * 24 * 3600;
const SAMPLE = sample();
const COMMIT = "a".repeat(40);
const PUBLISHED = { commit: COMMIT, ...SAMPLE };
const FOLDER = mkdtempSync(join(tmpdir(), "reading-"));
const FILE = join(FOLDER, "snapshot.json");
const ARGUMENTS = process.argv;

function answer(body: unknown, status = 200) {
  const text = typeof body === "string" ? body : JSON.stringify(body);
  const fake = vi.fn(async (_address: string, _options?: RequestInit) => {
    return new Response(text, { status });
  });
  vi.stubGlobal("fetch", fake);
  return fake;
}

async function run(script: string, ...given: string[]): Promise<string[]> {
  const said: string[] = [];
  vi.spyOn(console, "log").mockImplementation((line) => said.push(line));
  process.argv = ["node", script, ...given];
  vi.resetModules();
  await import(script);
  return said;
}

beforeEach(() => {
  pauses.length = 0;
  vi.spyOn(console, "error").mockImplementation(() => {});
});

afterEach(() => {
  process.argv = ARGUMENTS;
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

afterAll(() => rmSync(FOLDER, { recursive: true }));

describe("the comparison with the published reading", () => {
  const compared = (snapshot: object = SAMPLE, commit = COMMIT) => {
    writeFileSync(FILE, JSON.stringify(snapshot));
    return run("./compare.ts", FILE, commit);
  };

  it("keeps the site for the same reading and the same commit", async () => {
    const fetched = answer({
      ...PUBLISHED,
      status: { ...SAMPLE.status, uptime_seconds: 1, servers: 9 },
    });
    expect(await compared()).toEqual(["changed=false"]);
    expect(fetched.mock.calls[0]?.[0]).toBe("https://discord.bonk-os.app/snapshot.json");
    expect(fetched.mock.calls[0]?.[1]?.signal).toBeInstanceOf(AbortSignal);
  });

  it("replaces the site for another commit, another reading, or none", async () => {
    answer(PUBLISHED);
    expect(await compared(SAMPLE, "b".repeat(40))).toEqual(["changed=true"]);
    const bonk = { ...SAMPLE.status, version: "9.9.9" };
    expect(await compared({ ...SAMPLE, status: bonk })).toEqual(["changed=true"]);
    answer("not found", 404);
    expect(await compared()).toEqual(["changed=true"]);
  });

  it("replaces a published reading whose form is no longer known", async () => {
    for (const published of [SAMPLE, { ...PUBLISHED, cli: undefined }, {}]) {
      answer(published);
      expect(await compared()).toEqual(["changed=true"]);
    }
  });

  it("publishes again over a site that cannot be read, after several short tries", async () => {
    const patience = vi.spyOn(AbortSignal, "timeout");
    const told = vi.mocked(console.error);
    const cause = new Error("certificate has expired");
    const refused = () => vi.fn().mockRejectedValue(new TypeError("fetch failed", { cause }));
    for (const [fetched, why] of [
      [answer("closed", 503), "503"],
      [answer("denied", 403), "403"],
      [answer("<html>", 200), "JSON"],
      [refused(), "certificate has expired"],
    ] as const) {
      pauses.length = 0;
      told.mockClear();
      vi.stubGlobal("fetch", fetched);
      expect(await compared()).toEqual(["changed=true"]);
      expect(fetched).toHaveBeenCalledTimes(3);
      expect(pauses).toHaveLength(2);
      const lines = told.mock.calls.map((line) => line.join(" "));
      expect(lines.filter((line) => line.includes(why))).toHaveLength(3);
      expect(lines.at(-1)).toContain("is published again");
    }
    for (const [wait] of patience.mock.calls) expect(wait).toBeLessThanOrEqual(10_000);
  });

  it("keeps the comparison when the site answers at another try", async () => {
    const fetched = vi
      .fn()
      .mockRejectedValueOnce(new TypeError("fetch failed"))
      .mockImplementation(async () => Response.json(PUBLISHED));
    vi.stubGlobal("fetch", fetched);
    expect(await compared()).toEqual(["changed=false"]);
    expect(fetched).toHaveBeenCalledTimes(2);
  });

  it("refuses a history that lost a published publication, but for the oldest", async () => {
    const { changes } = SAMPLE;
    const { publications } = changes;
    const [latest] = publications;
    const without = { ...SAMPLE, changes: { ...changes, publications: publications.slice(1) } };
    answer(PUBLISHED);
    await expect(compared(without)).rejects.toThrow(`${latest?.sequence}`);
    const last = { ...SAMPLE, changes: { ...changes, publications: publications.slice(0, 1) } };
    await expect(compared(last)).rejects.toThrow("/api/changes.publications: ");
    const old = { sequence: takenAt(SAMPLE.status) - YEAR - 1, changes: latest?.changes };
    const longer = { ...changes, publications: [...publications, old] };
    answer({ ...PUBLISHED, changes: longer });
    expect(await compared()).toEqual(["changed=true"]);
  });
});

describe("the reading of the bot", () => {
  const answers: Record<string, unknown> = {
    "/api": SAMPLE.status,
    "/api/service": SAMPLE.service,
    "/api/cli": SAMPLE.cli,
    "/api/examples": SAMPLE.examples,
    "/api/changes": SAMPLE.changes,
    "/api/incidents": SAMPLE.incidents,
  };

  it("asks less than sixty times a minute, with patience and an end", async () => {
    const patience = vi.spyOn(AbortSignal, "timeout");
    const fetched = vi.fn(async (address: string, _options: RequestInit) =>
      Response.json(answers[new URL(address).pathname]),
    );
    vi.stubGlobal("fetch", fetched);
    await run("./command.ts", FILE);
    expect(JSON.parse(readFileSync(FILE, "utf8"))).toEqual(SAMPLE);
    expect(pauses).toHaveLength(fetched.mock.calls.length - 1);
    for (const pause of pauses) expect(pause).toBeGreaterThan(1000);
    for (const [, { signal }] of fetched.mock.calls) expect(signal).toBeInstanceOf(AbortSignal);
    for (const [wait] of patience.mock.calls) {
      expect(wait).toBeGreaterThanOrEqual(5000);
      expect(wait).toBeLessThanOrEqual(60_000);
    }
  });

  it("stops for a refusal, or an answer without end", async () => {
    answer({ error: "closed" }, 503);
    await expect(run("./command.ts", FILE)).rejects.toThrow("/api: 503");
    answer(" ".repeat(2 ** 20 + 1));
    await expect(run("./command.ts", FILE)).rejects.toThrow("/api: expected at most 1048576 bytes");
  });
});
