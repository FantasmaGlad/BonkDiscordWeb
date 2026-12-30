// SPDX-License-Identifier: MIT
// SPDX-FileCopyrightText: 2026 FantasmaGlad

export const HOUR = 3600;

const written = (unix: number): string => new Date(unix * 1000).toISOString();

export const day = (unix: number): string => written(unix).slice(0, 10);
export const clock = (unix: number): string => written(unix).slice(11, 16);
export const stamp = (unix: number): string => `${day(unix)} ${clock(unix)} UTC`;
export const iso = (unix: number): string => `${written(unix).slice(0, 19)}Z`;
export const minuteOf = (instant: string): number => Math.floor(Date.parse(instant) / 60_000);
