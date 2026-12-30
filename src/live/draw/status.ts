// SPDX-License-Identifier: MIT
// SPDX-FileCopyrightText: 2026 FantasmaGlad

import { PARTS, type Status } from "../../contract/status.ts";
import { type Element, element } from "../../site/element.ts";
import { fill } from "../../site/fill.ts";
import { stamp } from "../../site/moment.ts";
import { grouped, hundredths } from "../../site/number.ts";
import type { LiveText, Settings } from "../settings.ts";
import { chart } from "./chart.ts";
import { facts } from "./facts.ts";

const CLASSES = { ok: "ok", error: "error", unchecked: "unknown" } as const;

function stateOf(works: boolean | null): keyof typeof CLASSES {
  if (works === null) return "unchecked";
  return works ? "ok" : "error";
}

function parts(status: Status, text: LiveText): Element {
  const items = PARTS.map((part) => {
    const state = stateOf(status.parts[part]);
    const shown = element("strong", {}, text.states[state]);
    return element("li", { class: CLASSES[state] }, `${text.parts[part]} `, shown);
  });
  return element("ul", { class: "parts", "aria-label": text.partsLabel }, ...items);
}

function counters(status: Status, { text, tag }: Settings): Element {
  const { facts: names, noData } = text;
  const known = <T>(value: T | null, show: (value: T) => string) =>
    value === null ? noData : show(value);
  const { median, p99 } = status.answer_ms;
  const { sequence, images, stale } = status.catalog;
  return facts([
    [names.servers, grouped(status.servers, tag)],
    [names.commands, grouped(status.commands_all_time, tag)],
    [
      names.available,
      known(status.availability_hundredths_of_percent, (value) => `${hundredths(value, tag)} %`),
    ],
    [names.answers, median === null || p99 === null ? noData : `${median} ms, ${p99} ms`],
    [names.catalog, known(sequence, stamp)],
    [names.images, images === null || stale === null ? noData : `${images}, ${stale}`],
  ]);
}

export function drawStatus(status: Status, settings: Settings) {
  const period = status.usage.find(({ id }) => id === settings.period);
  if (period === undefined) throw new Error(fill("no period {id}", { id: settings.period ?? "" }));
  return {
    parts: parts(status, settings.text),
    chart: chart(period, status.started + status.uptime_seconds, settings.text.chart),
    facts: counters(status, settings),
  };
}
