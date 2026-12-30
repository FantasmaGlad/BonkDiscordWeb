// SPDX-License-Identifier: MIT
// SPDX-FileCopyrightText: 2026 FantasmaGlad

const MOST_MARKS = 5;
const FACTORS = [1, 2, 5];

export type Graduation = { top: number; marks: number[] };

export function stepOf(highest: number): number {
  for (let power = 1; ; power *= 10) {
    const factor = FACTORS.find((factor) => highest <= factor * power * MOST_MARKS);
    if (factor !== undefined) return factor * power;
  }
}

export function graduation(value: number): Graduation {
  const highest = Math.max(1, value);
  const step = stepOf(highest);
  const count = Math.ceil(highest / step);
  return { top: count * step, marks: Array.from({ length: count + 1 }, (_, at) => at * step) };
}
