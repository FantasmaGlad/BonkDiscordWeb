// SPDX-License-Identifier: MIT
// SPDX-FileCopyrightText: 2026 FantasmaGlad

import { anchor, element, type Leaf } from "./element.ts";

export type Links = Record<string, string>;

const LINK = /\[([^\]]+)\]\((\w+)\)/;

function linked(text: string, links: Links): Leaf[] {
  const [found, label = "", name = ""] = LINK.exec(text) ?? [];
  const address = Object.hasOwn(links, name) ? links[name] : undefined;
  if (found === undefined || address === undefined) return text === "" ? [] : [text];
  const at = text.indexOf(found);
  return [
    ...linked(text.slice(0, at), links),
    anchor(address, label),
    ...linked(text.slice(at + found.length), links),
  ];
}

export function marked(text: string, links: Links = {}): Leaf[] {
  const parts = text.split("`");
  if (parts.length % 2 === 0) return [text];
  return parts.flatMap((part, at) =>
    at % 2 === 1 ? [element("code", {}, part)] : linked(part, links),
  );
}

export const unmarked = (text: string): string => text.replaceAll("`", "");
