// SPDX-License-Identifier: MIT
// SPDX-FileCopyrightText: 2026 FantasmaGlad

import { readFileSync } from "node:fs";
import { CHANGES } from "../contract/changes.ts";
import { CLI } from "../contract/cli.ts";
import { EXAMPLES, type Played } from "../contract/examples.ts";
import { SERVICE } from "../contract/service.ts";
import { ContractError } from "../contract/shape.ts";
import type { Snapshot } from "./snapshot.ts";

const HOST = "public/CNAME";

function checkSite({ service }: Snapshot): void {
  const address = `https://${readFileSync(HOST, "utf8").trim()}`;
  if (service.site !== address) {
    const expected = `the address of ${HOST}, ${address}`;
    throw new ContractError(`${SERVICE.address}.site`, expected, service.site);
  }
}

function checkVersion({ status, cli, examples }: Snapshot): void {
  for (const [{ address }, { bonk }] of [
    [CLI, cli],
    [EXAMPLES, examples],
  ] as const) {
    if (bonk !== status.bonk) {
      throw new ContractError(`${address}.bonk`, `the version of /api, ${status.bonk}`, bonk);
    }
  }
}

function checkPlayed(played: Played, field: string, machines: string[]): void {
  if (!machines.includes(played.machine)) {
    throw new ContractError(`${field}.machine`, `a machine of ${CLI.address}`, played.machine);
  }
  if ((played.ending === "exit") !== (played.exit_code !== null)) {
    const expected = "a number for a run that exits, null for another";
    throw new ContractError(`${field}.exit_code`, expected, played.exit_code);
  }
}

function checkExamples({ cli, examples }: Snapshot): void {
  const machines = cli.machines.map(({ id }) => id);
  const commands = cli.commands.map(({ command }) => command);
  for (const [at, played] of examples.commands.entries()) {
    const field = `${EXAMPLES.address}.commands[${at}]`;
    checkPlayed(played, field, machines);
    if (!commands.includes(played.command)) {
      throw new ContractError(`${field}.command`, `a command of ${CLI.address}`, played.command);
    }
  }
  for (const [at, played] of examples.machines.entries()) {
    checkPlayed(played, `${EXAMPLES.address}.machines[${at}]`, machines);
  }
  const shown = examples.machines.map(({ machine }) => machine);
  if (machines.some((id) => !shown.includes(id))) {
    throw new ContractError(`${EXAMPLES.address}.machines`, `each of ${machines}`, shown);
  }
}

function checkOrder({ changes }: Snapshot): void {
  for (const [at, { sequence }] of changes.publications.entries()) {
    const newer = changes.publications[at - 1];
    if (newer !== undefined && newer.sequence <= sequence) {
      const field = `${CHANGES.address}.publications[${at}].sequence`;
      throw new ContractError(field, `a number below ${newer.sequence}`, sequence);
    }
  }
}

export function check(snapshot: Snapshot): void {
  checkSite(snapshot);
  checkVersion(snapshot);
  checkExamples(snapshot);
  checkOrder(snapshot);
}
