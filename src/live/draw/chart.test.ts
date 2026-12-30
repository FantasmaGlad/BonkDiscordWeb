// SPDX-License-Identifier: MIT
// SPDX-FileCopyrightText: 2026 FantasmaGlad

import { describe, expect, it } from "vitest";
import type { Leaf } from "../../site/element.ts";
import { EN } from "../../texts/en.ts";
import { chart, periodTitle } from "./chart.ts";
import { stepOf } from "./graduation.ts";

const TEXT = EN.live.chart;
const NOW = 1000 * 3600;

function all(leaf: Leaf, tag: string): Extract<Leaf, object>[] {
  if (typeof leaf === "string") return [];
  return [
    ...(leaf.tag === tag ? [leaf] : []),
    ...leaf.children.flatMap((child) => all(child, tag)),
  ];
}

const points = (leaf: Leaf) => all(leaf, "polyline")[0]?.attributes.points ?? "";

describe("the chart", () => {
  it("has round graduations", () => {
    for (const [highest, step] of [
      [1, 1],
      [5, 1],
      [6, 2],
      [11, 5],
      [26, 10],
      [480, 100],
    ] as const) {
      expect(stepOf(highest), String(highest)).toBe(step);
    }
  });

  it("starts its line at zero and reaches the highest count", () => {
    const values = [...Array<number>(23).fill(0), 5];
    const drawn = chart({ id: "24h", hours: 1, values }, NOW, TEXT);
    expect(points(drawn)).toMatch(/^0,10000 .* 10000,0$/);
    const said = all(drawn, "text").flatMap(({ children }) => children);
    expect(said).toEqual(expect.arrayContaining(["12:00", "5", "02-11 16:00: 5"]));
    expect(all(drawn, "figcaption")[0]?.children).toEqual(["Commands per hour, 5 in 24 hours"]);
  });

  it("draws silence as a flat line, and a single value without a fault", () => {
    const silent = { id: "30d", hours: 24, values: Array<number>(30).fill(0) };
    expect(points(chart(silent, NOW, TEXT))).not.toMatch(/,0( |$)/);
    expect(points(chart({ id: "x", hours: 1, values: [3] }, NOW, TEXT))).not.toContain("NaN");
  });

  it("names a period by its length, whatever the bot calls it", () => {
    const title = (hours: number, count: number) =>
      periodTitle({ id: "x", hours, values: Array<number>(count).fill(0) }, TEXT);
    expect([title(1, 24), title(6, 28), title(24, 30)]).toEqual(["24 hours", "7 days", "30 days"]);
  });
});
