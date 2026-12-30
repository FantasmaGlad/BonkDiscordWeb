// SPDX-License-Identifier: MIT
// SPDX-FileCopyrightText: 2026 FantasmaGlad

import { anchor, type Element, element } from "./element.ts";
import { marked, unmarked } from "./marked.ts";

export type Crumb = { path: string; title: string };
export type Heading = { title: string; summary: string; parent?: Crumb | undefined };

export const documentTitle = ({ title }: Heading, name: string): string =>
  title === name ? name : `${unmarked(title)} | ${name}`;

export function titleBlock({ title, summary, parent }: Heading, prefix: string): Element {
  const trail =
    parent === undefined
      ? []
      : [element("p", { class: "trail" }, anchor(`${prefix}${parent.path}`, parent.title))];
  return element(
    "div",
    { class: "title" },
    ...trail,
    element("h1", {}, ...marked(title)),
    element("p", {}, ...marked(summary)),
  );
}
