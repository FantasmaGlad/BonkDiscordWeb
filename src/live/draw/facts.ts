// SPDX-License-Identifier: MIT
// SPDX-FileCopyrightText: 2026 FantasmaGlad

import { type Element, element, type Leaf } from "../../site/element.ts";

export type Fact = [name: string, value: string];

export function facts(list: Fact[], wide = false): Element {
  const shown = (value: string): Leaf => (wide ? element("code", {}, value) : value);
  const rows = list.map(([name, value]) =>
    element("div", {}, element("dt", {}, name), element("dd", {}, shown(value))),
  );
  return element("dl", { class: wide ? "facts wide" : "facts" }, ...rows);
}
