// SPDX-License-Identifier: MIT
// SPDX-FileCopyrightText: 2026 FantasmaGlad

import { readFileSync } from "node:fs";
import { expect, it } from "vitest";

const WORKFLOW = readFileSync(".github/workflows/site.yml", "utf8");
const [, ...jobs] = WORKFLOW.split(/^ {2}(?=\w+:$)/m);
const job = (name: string): string => jobs.find((text) => text.startsWith(`${name}:`)) ?? "";
const lineOf = (name: string, key: string) =>
  new RegExp(`^ {4}${key}: (.*)$`, "m").exec(job(name))?.[1];

it("tests the code before every publication, the hourly one too", () => {
  expect(job("check")).toContain("pnpm test");
  expect(lineOf("check", "if")).toBeUndefined();
  expect(lineOf("build", "needs")).toBe("[check, reading]");
  expect(lineOf("build", "if")).toBe(
    "needs.reading.outputs.changed == 'true' || github.event_name == 'workflow_dispatch'",
  );
});

it("publishes the commit with the reading, and compares it", () => {
  expect(job("reading")).toContain('compare.ts snapshot.json "$GITHUB_SHA"');
  expect(job("build")).toContain('pnpm build snapshot.json "$GITHUB_SHA"');
});

it("installs pnpm by its digest", () => {
  const { packageManager } = JSON.parse(readFileSync("package.json", "utf8"));
  expect(packageManager).toMatch(/^pnpm@\d+\.\d+\.\d+\+sha512\.[0-9a-f]{128}$/);
});
