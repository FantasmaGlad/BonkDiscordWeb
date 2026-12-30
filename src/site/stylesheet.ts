// SPDX-License-Identifier: MIT
// SPDX-FileCopyrightText: 2026 FantasmaGlad

import { readFileSync } from "node:fs";

const SHEETS = ["base", "parts", "chart", "small"];

export const stylesheet = (): string =>
  SHEETS.map((name) => readFileSync(`src/site/style/${name}.css`, "utf8")).join("");
