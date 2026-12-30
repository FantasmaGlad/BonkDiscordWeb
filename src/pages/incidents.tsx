// SPDX-License-Identifier: MIT
// SPDX-FileCopyrightText: 2026 FantasmaGlad

import { drawIncidents, incidentTurns } from "../live/draw/incidents.ts";
import { reading } from "../live/draw/reading.ts";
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
    show: (turn) => {
      const settings = settingsOf(turn.number);
      return (
        <>
          <Drawn of={named(drawIncidents(incidents, settings))} />
          <Pager context={context} base={base} turn={turn} />
          <Drawn of={named({ reading: reading(settings, "read") })} />
        </>
      );
    },
  });
  const listed = incidents.incidents.length > 0;
  return pages.map((page, at) => ({ ...page, listed, live: settingsOf(at + 1) }));
}
