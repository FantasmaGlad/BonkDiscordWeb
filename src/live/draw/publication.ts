// SPDX-License-Identifier: MIT
// SPDX-FileCopyrightText: 2026 FantasmaGlad

import { type Change, KINDS, type Publication } from "../../contract/changes.ts";
import { type Element, element, type Leaf } from "../../site/element.ts";
import { fill } from "../../site/fill.ts";
import { PATHS } from "../../site/links.ts";
import { stamp } from "../../site/moment.ts";
import { pager, summaryOf, type Turn, titleOf, turns } from "../../site/pager.ts";
import type { Heading } from "../../site/title.ts";
import type { LiveText } from "../settings.ts";

const SIZE = 5;
const MOVED = ["version", "channel"];

export function outline({ changes }: Publication, text: LiveText): string {
  const counted = KINDS.map((kind) => ({
    kind,
    count: changes.filter((change) => change.kind === kind).length,
  }));
  const present = counted.filter(({ count }) => count > 0);
  return present.map(({ kind, count }) => `${text.kinds[kind]}: ${count}`).join("; ");
}

function row(change: Change, text: LiveText): Element {
  const { kind, title, arch, before, after, url, sha256 } = change;
  const name = url === undefined ? title : element("a", { href: url, rel: "nofollow" }, title);
  const moved =
    MOVED.includes(kind) && before !== undefined && after !== undefined
      ? fill(text.catalog.moved, { before, after }).replaceAll("_", " ")
      : "";
  const detail = `${text.kinds[kind]}, ${arch ?? text.catalog.every}${moved}`;
  const hash: Leaf[] = sha256 === undefined ? [] : [element("code", { title: "SHA-256" }, sha256)];
  return element("li", {}, element("strong", {}, name), element("span", {}, detail), ...hash);
}

export const changeTurns = ({ changes }: Publication) => turns(changes, SIZE);

export function publicationHeading(
  publication: Publication,
  turn: Turn<Change>,
  text: LiveText,
): Heading {
  const title = fill(text.catalog.of, { when: stamp(publication.sequence) });
  return {
    title: titleOf(title, turn, text.pager),
    summary: summaryOf(`${outline(publication, text)}.`, turn, text.pager),
    parent: { path: PATHS.catalog, title: text.catalog.title },
  };
}

export const publicationRows = (
  turn: Turn<Change>,
  addressOf: (number: number) => string,
  text: LiveText,
): Element[] => [
  element("ul", { class: "rows" }, ...turn.items.map((change) => row(change, text))),
  ...pager(turn, addressOf, text.pager),
];
