// SPDX-License-Identifier: MIT
// SPDX-FileCopyrightText: 2026 FantasmaGlad

export type Leaf = string | Element;
export type Element = { tag: string; attributes: Record<string, string>; children: Leaf[] };

export const element = (
  tag: string,
  attributes: Record<string, string>,
  ...children: Leaf[]
): Element => ({ tag, attributes, children });

export const anchor = (href: string, ...children: Leaf[]): Element =>
  element("a", { href }, ...children);

export const paragraph = (...children: Leaf[]): Element => element("p", {}, ...children);
