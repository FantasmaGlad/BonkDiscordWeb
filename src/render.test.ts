// SPDX-License-Identifier: MIT
// SPDX-FileCopyrightText: 2026 FantasmaGlad

import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { sample } from "./snapshot/snapshot.ts";

const written = vi.hoisted(() => new Map<string, string>());
const RECEIVED = "received.json";
const COMMIT = "a".repeat(40);
const received = structuredClone(sample());
received.status.version = "7.7.7";

vi.mock("node:fs", async (original) => {
  const real = await original<typeof import("node:fs")>();
  const readFileSync = (file: string, coding: "utf8") => {
    if (file === RECEIVED) return JSON.stringify(received);
    return file === "dist/live.js" ? "live" : real.readFileSync(file, coding);
  };
  const writeFileSync = (file: string, content: string) => written.set(file, content);
  return { ...real, readFileSync, writeFileSync, mkdirSync: () => {} };
});

const ARGUMENTS = process.argv;

beforeEach(async () => {
  vi.spyOn(console, "log").mockImplementation(() => {});
  process.argv = ["node", "render.js", RECEIVED, COMMIT];
  await import("./render.ts");
});

afterEach(() => {
  process.argv = ARGUMENTS;
  vi.restoreAllMocks();
});

it("writes the pages of the reading it receives, and the reading with its commit", () => {
  expect(written.get("dist/versions/index.html")).toContain("7.7.7");
  const published = JSON.parse(written.get("dist/snapshot.json") ?? "{}");
  expect(published).toEqual({ commit: COMMIT, ...received });
  for (const file of ["index.html", "404.html", "style.css", "robots.txt", "sitemap.xml"]) {
    expect(written.get(`dist/${file}`), file).toBeTruthy();
  }
});
