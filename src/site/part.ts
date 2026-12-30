// SPDX-License-Identifier: MIT
// SPDX-FileCopyrightText: 2026 FantasmaGlad

import type { Element } from "./element.ts";

export const PART = "data-part";

export type Parts = Record<string, Element>;

export const named = (parts: Parts): Element[] =>
  Object.entries(parts).map(([name, { tag, attributes, children }]) => ({
    tag,
    attributes: { ...attributes, [PART]: name },
    children,
  }));
