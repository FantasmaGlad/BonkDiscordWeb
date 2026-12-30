// SPDX-License-Identifier: MIT
// SPDX-FileCopyrightText: 2026 FantasmaGlad

import { type Element, element, type Leaf } from "../../site/element.ts";

export type Row = { id?: string; cells: Leaf[] };

export const table = (heads: string[], rows: Row[]): Element =>
  element(
    "table",
    {},
    element("thead", {}, element("tr", {}, ...heads.map((head) => element("th", {}, head)))),
    element(
      "tbody",
      {},
      ...rows.map(({ id, cells }) =>
        element(
          "tr",
          id === undefined ? {} : { id },
          ...cells.map((cell) => (typeof cell === "string" ? element("td", {}, cell) : cell)),
        ),
      ),
    ),
  );
