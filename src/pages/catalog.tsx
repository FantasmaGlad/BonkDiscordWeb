// SPDX-License-Identifier: MIT
// SPDX-FileCopyrightText: 2026 FantasmaGlad

import type { Publication } from "../contract/changes.ts";
import {
  changeTurns,
  outline,
  publicationHeading,
  publicationRows,
} from "../live/draw/publication.ts";
import { reading } from "../live/draw/reading.ts";
import { numbered, publicationPath } from "../site/address.ts";
import { Drawn } from "../site/drawn.tsx";
import { BONK, PATHS } from "../site/links.ts";
import { marked } from "../site/marked.ts";
import { stamp } from "../site/moment.ts";
import type { Context, Page } from "../site/page.ts";
import { turns } from "../site/pager.ts";
import { named, PART } from "../site/part.ts";
import { listing, Pager } from "./listing.tsx";

const SIZE = 8;

function Rows({ context, shown }: { context: Context; shown: Publication[] }) {
  const { text, prefix } = context;
  if (shown.length === 0) {
    return (
      <p>
        <Drawn of={marked(text.catalog.none, { systems: BONK.systems })} />
      </p>
    );
  }
  return (
    <ul className="rows">
      {shown.map((publication) => (
        <li key={publication.sequence}>
          <a href={`${prefix}${publicationPath(publication.sequence)}`}>
            {stamp(publication.sequence)}
          </a>
          <span>{outline(publication, text.live)}</span>
        </li>
      ))}
    </ul>
  );
}

function lists(context: Context): Page[] {
  const { snapshot, text } = context;
  const { publications } = snapshot.changes;
  const base = PATHS.catalog;
  const live = context.live("catalog", { latest: publications[0]?.sequence ?? 0 });
  const [first, ...others] = listing(context, {
    base,
    title: text.live.catalog.title,
    summary: text.catalog.summary,
    turns: turns(publications, SIZE),
    show: (turn) => (
      <>
        <div className="whole" {...{ [PART]: "list" }}>
          <Rows context={context} shown={turn.items} />
          <Pager context={context} base={base} turn={turn} />
        </div>
        {turn.number === 1 && <Drawn of={named({ reading: reading(live, "read") })} />}
      </>
    ),
  });
  return first === undefined ? [] : [{ ...first, live }, ...others];
}

function detail(context: Context, publication: Publication): Page[] {
  const { text, prefix } = context;
  const base = publicationPath(publication.sequence);
  const addressOf = (number: number) => `${prefix}${numbered(base, number)}`;
  return changeTurns(publication).map((turn) => ({
    path: numbered(base, turn.number),
    ...publicationHeading(publication, turn, text.live),
    changed: publication.sequence,
    body: <Drawn of={publicationRows(turn, addressOf, text.live)} />,
  }));
}

export const catalogPages = (context: Context): Page[] => [
  ...lists(context),
  ...context.snapshot.changes.publications.flatMap((publication) => detail(context, publication)),
];
