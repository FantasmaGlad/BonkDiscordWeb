// SPDX-License-Identifier: MIT
// SPDX-FileCopyrightText: 2026 FantasmaGlad

import { drawIncidents, incidentTurns } from "../live/draw/incidents.ts";
import { Drawn } from "../site/drawn.tsx";
import { fill } from "../site/fill.ts";
import { PATHS } from "../site/links.ts";
import type { Context, Page } from "../site/page.ts";
import { named } from "../site/part.ts";
import { listing, Pager } from "./listing.tsx";

export function incidentsPages(context: Context): Page[] {
  const { snapshot, text } = context;
  const { incidents, service } = snapshot;
  const base = PATHS.incidents;
  const settingsOf = (page: number) => context.live("incidents", { page });
  const pages = listing(context, {
    base,
    title: text.incidents.title,
    summary: fill(text.incidents.summary, { minutes: service.tolerated_minutes }),
    turns: incidentTurns(incidents),
    show: (turn) => (
      <>
        <Drawn of={named(drawIncidents(incidents, settingsOf(turn.number)))} />
        <Pager context={context} base={base} turn={turn} />
      </>
    ),
  });
  return pages.map((page, at) => ({ ...page, live: settingsOf(at + 1) }));
}
