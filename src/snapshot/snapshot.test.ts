// SPDX-License-Identifier: MIT
// SPDX-FileCopyrightText: 2026 FantasmaGlad

import { describe, expect, it } from "vitest";
import { sameButCounters } from "./change.ts";
import { collect } from "./robot.ts";
import { readSnapshot, sample } from "./snapshot.ts";

const SAMPLE = sample();
const { changes } = SAMPLE;
const [first, ...others] = changes.publications;

function robot(answers: Record<string, unknown> = {}) {
  const asked: string[] = [];
  const known: Record<string, unknown> = {
    "/api": SAMPLE.status,
    "/api/service": SAMPLE.service,
    "/api/cli": SAMPLE.cli,
    "/api/examples": SAMPLE.examples,
    "/api/incidents": SAMPLE.incidents,
    "/api/changes": { ...changes, page: 1, pages: 2, publications: [first] },
    "/api/changes?page=2": { ...changes, page: 2, pages: 2, publications: others },
    ...answers,
  };
  const ask = async (address: string) => {
    asked.push(address);
    return known[address];
  };
  return { ask, asked };
}

const collected = (answers?: Record<string, unknown>) =>
  collect(robot(answers).ask, async () => {});

describe("the reading of the bot", () => {
  it("joins every page of the changes", async () => {
    const { ask, asked } = robot();
    let pauses = 0;
    const read = await collect(ask, async () => {
      pauses += 1;
    });
    expect(read).toEqual({ ...SAMPLE, changes: { ...changes, page: 1, pages: 1 } });
    expect(asked).toHaveLength(7);
    expect(pauses).toBe(asked.length - 1);
  });

  it("fails with the address that does not answer, or the field that is absent", async () => {
    const silent = async () => {
      throw new Error("/api: 503");
    };
    await expect(collect(silent, async () => {})).rejects.toThrow("/api: 503");
    const { samples, ...cli } = SAMPLE.cli;
    expect(samples).not.toEqual([]);
    await expect(collected({ "/api/cli": cli })).rejects.toThrow("/api/cli.samples: ");
  });

  it("refuses answers that contradict each other", async () => {
    const { examples, cli, service } = SAMPLE;
    const [example] = examples.commands;
    for (const [address, answer, field] of [
      ["/api/examples", { ...examples, bonk: "9" }, "/api/examples.bonk"],
      ["/api/examples", { ...examples, machines: examples.machines.slice(1) }, ".machines: "],
      ["/api/examples", { ...examples, commands: [{ ...example, machine: "x" }] }, "[0].machine"],
      ["/api/examples", { ...examples, commands: [{ ...example, command: "x" }] }, "[0].command"],
      ["/api/examples", { ...examples, commands: [{ ...example, exit_code: null }] }, "exit_code"],
      ["/api/cli", { ...cli, bonk: "9" }, "/api/cli.bonk"],
      ["/api/service", { ...service, site: "https://example.org" }, "/api/service.site: "],
      ["/api/service", { ...service, site: `${service.site}/` }, "/api/service.site: "],
      [
        "/api/changes",
        { ...changes, page: 1, pages: 1, publications: [] },
        "/api/changes.publications: ",
      ],
      ["/api/changes?page=2", { ...changes, page: 2, pages: 2, publications: [first] }, "sequence"],
    ] as const) {
      await expect(collected({ [address]: answer }), field).rejects.toThrow(field);
    }
  });
});

describe("a published reading", () => {
  it("is replaced for a change, and kept when only the counters move", () => {
    const { status, incidents } = SAMPLE;
    const later = { ...status, uptime_seconds: 1, servers: 9, commands_all_time: 99, usage: [] };
    expect(sameButCounters(SAMPLE, { ...SAMPLE, status: later })).toBe(true);
    const updated = { ...status, version: "9.9.9" };
    expect(sameButCounters(SAMPLE, { ...SAMPLE, status: updated })).toBe(false);
    const quiet = { ...incidents, incidents: [] };
    expect(sameButCounters(SAMPLE, { ...SAMPLE, incidents: quiet })).toBe(false);
  });
});

it("reads the versioned file with the same contract", () => {
  expect(readSnapshot(JSON.parse(JSON.stringify(SAMPLE)))).toEqual(SAMPLE);
  expect(() => readSnapshot({ ...SAMPLE, service: undefined })).toThrow("/api/service: ");
});
