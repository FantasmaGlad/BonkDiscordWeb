// SPDX-License-Identifier: MIT
// SPDX-FileCopyrightText: 2026 FantasmaGlad

import type { Leaf } from "../site/element.ts";
import { named, PART, type Parts } from "../site/part.ts";

const SVG = "http://www.w3.org/2000/svg";
const HTML = "http://www.w3.org/1999/xhtml";

function built(leaf: Leaf, parentSpace: string): Node {
  if (typeof leaf === "string") return document.createTextNode(leaf);
  const space = leaf.tag === "svg" ? SVG : parentSpace;
  const node = document.createElementNS(space, leaf.tag);
  for (const [name, value] of Object.entries(leaf.attributes)) node.setAttribute(name, value);
  node.append(...leaf.children.map((child) => built(child, space)));
  return node;
}

export function show(parts: Parts): void {
  for (const part of named(parts)) {
    const shown = document.querySelector(`[${PART}="${part.attributes[PART]}"]`);
    const drawn = built(part, HTML);
    if (shown?.isEqualNode(drawn)) continue;
    if (shown?.localName === part.tag) {
      for (const [name, value] of Object.entries(part.attributes)) shown.setAttribute(name, value);
      shown.replaceChildren(...drawn.childNodes);
    } else {
      shown?.replaceWith(drawn);
    }
  }
}
