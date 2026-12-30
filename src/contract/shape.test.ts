// SPDX-License-Identifier: MIT
// SPDX-FileCopyrightText: 2026 FantasmaGlad

import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { CHANGES } from "./changes.ts";
import { CLI } from "./cli.ts";
import { EXAMPLES } from "./examples.ts";
import { INCIDENTS } from "./incidents.ts";
import { SERVICE } from "./service.ts";
import { ContractError } from "./shape.ts";
import { STATUS } from "./status.ts";

type Json = null | boolean | number | string | Json[] | { [key: string]: Json };
type Step = string | number;

const ANSWERS = {
  status: STATUS,
  service: SERVICE,
  cli: CLI,
  examples: EXAMPLES,
  changes: CHANGES,
  incidents: INCIDENTS,
};
const SAMPLE = JSON.parse(readFileSync("src/snapshot/sample.json", "utf8"));
const OPTIONAL = /\.changes\[0\]\.(arch|before|after|url|sha256)$/;
const FREE = /\.commands_by_name\./;

function paths(value: Json, at: Step[] = []): Step[][] {
  const own = at.length > 0 ? [at] : [];
  if (Array.isArray(value)) {
    return [...own, ...(value.length > 0 ? paths(value[0] as Json, [...at, 0]) : [])];
  }
  if (typeof value === "object" && value !== null) {
    return [...own, ...Object.keys(value).flatMap((k) => paths(value[k] as Json, [...at, k]))];
  }
  return own;
}

function nameOf(address: string, path: Step[]): string {
  return path.reduce<string>(
    (name, step) => (typeof step === "number" ? `${name}[${step}]` : `${name}.${step}`),
    address,
  );
}

function altered(answer: Json, path: Step[], change: (parent: never, key: Step) => void): Json {
  const copy = structuredClone(answer);
  const last = path.at(-1) as Step;
  const parent = path
    .slice(0, -1)
    .reduce<Json>((at, step) => at?.[step as never] as unknown as Json, copy);
  change(parent as never, last);
  return copy;
}

function failure(read: () => unknown): string {
  try {
    read();
  } catch (error) {
    expect(error).toBeInstanceOf(ContractError);
    return (error as Error).message;
  }
  return "accepted";
}

describe.each(Object.entries(ANSWERS))("the answer %s", (key, { address, read }) => {
  const answer: Json = SAMPLE[key];

  it("is read whole", () => {
    expect(read(answer)).toEqual(answer);
  });

  it("is refused by name for each field that is absent", () => {
    for (const path of paths(answer)) {
      const name = nameOf(address, path);
      if (typeof path.at(-1) === "number" || OPTIONAL.test(name) || FREE.test(name)) continue;
      const without = altered(answer, path, (parent, step) => delete parent[step]);
      expect(failure(() => read(without))).toMatch(`${name}: `);
    }
  });

  it("is refused by name for each field of another type", () => {
    for (const path of paths(answer)) {
      const wrong = altered(answer, path, (parent: Json[], step) => {
        parent[step as number] = -1.5;
      });
      expect(failure(() => read(wrong))).toMatch(`${nameOf(address, path)}: `);
    }
  });

  it("is refused for an unknown schema_version, and read with a field more", () => {
    const next = { ...(answer as object), schema_version: 99 };
    expect(failure(() => read(next))).toMatch(/schema_version: expected \d, found 99/);
    expect(read({ ...(answer as object), added: true })).toEqual(answer);
  });
});

it("accepts no address that runs a script, and no name that leaves its folder", () => {
  const service = { ...SAMPLE.service, invite: "javascript:alert(1)" };
  expect(failure(() => SERVICE.read(service))).toMatch("/api/service.invite: ");
  const cli = structuredClone(SAMPLE.cli);
  cli.machines[0].id = "../../etc";
  expect(failure(() => CLI.read(cli))).toMatch("/api/cli.machines[0].id: ");
});
