// SPDX-License-Identifier: MIT
// SPDX-FileCopyrightText: 2026 FantasmaGlad

const FULL = 10_000;

export const grouped = (value: number, tag: string): string =>
  new Intl.NumberFormat(tag).format(value);

export const hundredths = (value: number, tag: string): string =>
  new Intl.NumberFormat(tag, { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(
    value / 100,
  );

export const share = (part: number, whole: number): number => Math.floor((part * FULL) / whole);

export const percent = (part: number, whole: number): string =>
  `${(share(part, whole) / 100).toFixed(2)}%`;
