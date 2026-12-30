// SPDX-License-Identifier: MIT
// SPDX-FileCopyrightText: 2026 FantasmaGlad

import { PATHS } from "./links.ts";

export const slugOf = (command: string): string => command.replaceAll(" ", "-");

export const commandPath = (command: string): string => `${PATHS.commands}${slugOf(command)}/`;
export const errorPath = (code: string): string => `${PATHS.errors}${code}/`;
export const machinePath = (id: string): string => `${PATHS.machines}${id}/`;
export const publicationPath = (sequence: number): string => `${PATHS.catalog}${sequence}/`;
export const periodPath = (id: string): string => `${PATHS.periods}${id}/`;

export const numbered = (base: string, number: number): string =>
  number === 1 ? base : `${base}page/${number}/`;

export const announced = (sequence: number, number: number): string =>
  `${PATHS.catalog}?at=${sequence}${number === 1 ? "" : `&page=${number}`}`;

export const fileOf = (path: string): string =>
  path.endsWith("/") ? `${path.slice(1)}index.html` : path.slice(1);
