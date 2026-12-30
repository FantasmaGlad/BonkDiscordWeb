// SPDX-License-Identifier: MIT
// SPDX-FileCopyrightText: 2026 FantasmaGlad

import { type Element, element } from "./element.ts";
import { fill } from "./fill.ts";

export type PagerText = {
  label: string;
  previous: string;
  next: string;
  place: string;
  suffix: string;
  summary: string;
};

export type Turn<T> = { number: number; pages: number; items: T[] };

export function turns<T>(items: T[], size: number): Turn<T>[] {
  const pages = Math.max(1, Math.ceil(items.length / size));
  return Array.from({ length: pages }, (_, at) => ({
    number: at + 1,
    pages,
    items: items.slice(at * size, (at + 1) * size),
  }));
}

export const titleOf = (title: string, { number }: Turn<unknown>, text: PagerText): string =>
  number === 1 ? title : `${title}${fill(text.suffix, { number })}`;

export const summaryOf = (summary: string, turn: Turn<unknown>, text: PagerText): string =>
  turn.number === 1 ? summary : `${summary} ${fill(text.summary, turnValues(turn))}`;

const turnValues = ({ number, pages }: Turn<unknown>) => ({ number, pages });

export function pager(
  turn: Turn<unknown>,
  addressOf: (number: number) => string,
  text: PagerText,
): Element[] {
  if (turn.pages === 1) return [];
  const step = (number: number, rel: string, label: string) =>
    number < 1 || number > turn.pages
      ? element("span", {}, label)
      : element("a", { rel, href: addressOf(number) }, label);
  return [
    element(
      "nav",
      { class: "pager", "aria-label": text.label },
      step(turn.number - 1, "prev", text.previous),
      element("span", {}, fill(text.place, turnValues(turn))),
      step(turn.number + 1, "next", text.next),
    ),
  ];
}
