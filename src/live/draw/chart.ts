// SPDX-License-Identifier: MIT
// SPDX-FileCopyrightText: 2026 FantasmaGlad

import type { Period } from "../../contract/status.ts";
import { type Element, element } from "../../site/element.ts";
import { fill } from "../../site/fill.ts";
import { clock, day, HOUR, stamp } from "../../site/moment.ts";
import { percent, share } from "../../site/number.ts";
import type { LiveText } from "../settings.ts";
import { type Graduation, graduation } from "./graduation.ts";

type ChartText = LiveText["chart"];
type Slot = { at: number; hour: number; runs: number };
type Plot = Graduation & { slots: Slot[]; last: number; hours: number; major: number };

const DAY = 24;
const MAJORS = [6, DAY, 7 * DAY];
const MOST_LABELS = 7;

function majorOf(span: number): number {
  const fits = MAJORS.find((major) => span / major <= MOST_LABELS);
  return fits ?? Math.ceil(span / MOST_LABELS / DAY) * DAY;
}

function plotOf({ hours, values }: Period, now: number): Plot {
  const last = Math.floor(now / HOUR / hours);
  const slots = values.map((runs, at) => ({
    at,
    hour: Math.max(0, last - values.length + 1 + at) * hours,
    runs,
  }));
  return {
    ...graduation(Math.max(...values)),
    slots,
    last: Math.max(1, values.length - 1),
    hours,
    major: majorOf(hours * values.length),
  };
}

const x = (plot: Plot, at: number): string => percent(at, plot.last);
const y = (plot: Plot, runs: number): string => percent(plot.top - runs, plot.top);
const isMajor = (plot: Plot, hour: number): boolean => hour % plot.major === 0;

const counted = (hours: number, text: ChartText): string =>
  hours <= DAY
    ? fill(text.hours, { count: hours })
    : fill(text.days, { count: Math.round(hours / DAY) });

function unitOf(hours: number, text: ChartText): string {
  if (hours === 1) return text.hour;
  return hours === DAY ? text.day : counted(hours, text);
}

export const periodTitle = ({ hours, values }: Period, text: ChartText): string =>
  counted(hours * values.length, text);

const left = (plot: Plot): Element[] =>
  plot.marks.map((runs) =>
    element("text", { x: "100%", dx: "-10", y: y(plot, runs), dy: "4" }, String(runs)),
  );

function grid(plot: Plot): Element[] {
  const across = plot.marks.map((runs) => {
    const at = y(plot, runs);
    return element("line", { class: "grid", x1: "0", x2: "100%", y1: at, y2: at });
  });
  const down = plot.slots.map((slot) => {
    const at = x(plot, slot.at);
    const [name, from] = isMajor(plot, slot.hour) ? ["grid", "0"] : ["minor", "98%"];
    return element("line", {
      class: name as string,
      x1: at,
      x2: at,
      y1: from as string,
      y2: "100%",
    });
  });
  return [...across, ...down];
}

function line(plot: Plot): Element {
  const points = plot.slots.map(
    ({ at, runs }) => `${share(at, plot.last)},${share(plot.top - runs, plot.top)}`,
  );
  return element(
    "svg",
    { viewBox: "0 0 10000 10000", preserveAspectRatio: "none", width: "100%", height: "100%" },
    element("polyline", { class: "line", points: points.join(" ") }),
  );
}

function slot(plot: Plot, { at, hour, runs }: Slot): Element {
  const [across, up] = [x(plot, at), y(plot, runs)];
  const [anchor, shift] = at * 2 > plot.last ? ["end", "-10"] : ["start", "10"];
  const from = hour * HOUR;
  const when = plot.hours === DAY ? day(from) : `${day(from).slice(5)} ${clock(from)}`;
  const place = { x: across, dx: shift as string, y: "14", "text-anchor": anchor as string };
  return element(
    "g",
    { class: "slot" },
    element(
      "svg",
      { x: across, width: percent(1, plot.last), height: "100%", overflow: "visible" },
      element("rect", { x: "-50%", width: "100%", height: "100%" }),
    ),
    element("line", { class: "cross", x1: across, x2: across, y1: "0", y2: "100%" }),
    element("circle", { cx: across, cy: up, r: "4" }),
    element("text", place, `${when}: ${runs}`),
  );
}

function below(plot: Plot): Element[] {
  const anchorOf = (at: number) => (at === 0 ? "start" : at === plot.last ? "end" : "middle");
  const labelled = plot.slots.filter(({ hour }) => isMajor(plot, hour));
  return labelled.map(({ at, hour }) =>
    element(
      "text",
      { x: x(plot, at), y: "15", "text-anchor": anchorOf(at) },
      plot.hours === 1 ? clock(hour * HOUR) : day(hour * HOUR).slice(5),
    ),
  );
}

function values(plot: Plot, text: ChartText): Element {
  const rows = plot.slots.map(({ hour, runs }) =>
    element(
      "tr",
      {},
      element("th", { scope: "row" }, stamp(hour * HOUR)),
      element("td", {}, String(runs)),
    ),
  );
  const heads = [text.from, text.commands].map((head) => element("th", {}, head));
  const head = element("thead", {}, element("tr", {}, ...heads));
  const table = element("table", {}, head, element("tbody", {}, ...rows));
  return element("div", { class: "hidden" }, table);
}

export function chart(period: Period, now: number, text: ChartText): Element {
  const plot = plotOf(period, now);
  const title = periodTitle(period, text);
  const total = period.values.reduce((sum, runs) => sum + runs, 0);
  const caption = fill(text.caption, { unit: unitOf(period.hours, text), total, period: title });
  const drawing = (name: string, ...children: Element[]) =>
    element("svg", { class: name, "aria-hidden": "true" }, ...children);
  return element(
    "figure",
    { class: "chart", "aria-label": fill(text.label, { period: title }) },
    element("figcaption", {}, caption),
    drawing("left", ...left(plot)),
    drawing("plot", ...grid(plot), line(plot), ...plot.slots.map((at) => slot(plot, at))),
    drawing("below", ...below(plot)),
    element("p", { class: "axis" }, text.axis),
    values(plot, text),
  );
}
