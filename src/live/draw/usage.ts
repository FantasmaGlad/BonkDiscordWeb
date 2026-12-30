// SPDX-License-Identifier: MIT
// SPDX-FileCopyrightText: 2026 FantasmaGlad

import { type Status, takenAt } from "../../contract/status.ts";
import { type Element, element, paragraph } from "../../site/element.ts";
import { fill } from "../../site/fill.ts";
import { day } from "../../site/moment.ts";
import { grouped } from "../../site/number.ts";
import type { Settings } from "../settings.ts";
import { table } from "./table.ts";

const MOST_USED = 11;

function mostUsed(status: Status, heads: string[]): Element {
  const commands = Object.entries(status.commands_by_name).sort(
    ([a, runs], [b, others]) => others - runs || (a < b ? -1 : 1),
  );
  const shown = commands.slice(0, MOST_USED);
  if (shown.length === 0) return element("div", {});
  return table(
    heads,
    shown.map(([name, runs]) => ({ cells: [name, String(runs)] })),
  );
}

export function drawUsage(status: Status, { text, tag }: Settings) {
  const { usage } = text;
  const total = status.commands_all_time;
  const since = status.commands_since ?? day(takenAt(status));
  const template = total === 1 ? usage.one : usage.many;
  return {
    total: paragraph(fill(template, { count: grouped(total, tag), since })),
    table: mostUsed(status, [usage.command, usage.uses]),
  };
}
