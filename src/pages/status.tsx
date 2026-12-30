// SPDX-License-Identifier: MIT
// SPDX-FileCopyrightText: 2026 FantasmaGlad

import type { Period } from "../contract/status.ts";
import { periodTitle } from "../live/draw/chart.ts";
import { reading } from "../live/draw/reading.ts";
import { drawStatus } from "../live/draw/status.ts";
import { periodPath } from "../site/address.ts";
import { Drawn } from "../site/drawn.tsx";
import { PATHS } from "../site/links.ts";
import type { Context, Page } from "../site/page.ts";
import { named } from "../site/part.ts";

function Buttons({ snapshot: { service }, text, prefix }: Context) {
  return (
    <div className="buttons">
      {service.install !== null && (
        <a className="button second" href={service.install}>
          {text.status.install}
        </a>
      )}
      {service.invite !== null && (
        <a className="button" href={`${prefix}${PATHS.join}`}>
          {text.status.join}
        </a>
      )}
    </div>
  );
}

const addressOf = (at: number, { id }: Period) => (at === 0 ? PATHS.status : periodPath(id));

function Periods({ context, current }: { context: Context; current: Period }) {
  const { snapshot, text, prefix } = context;
  return (
    <nav className="periods" aria-label={text.status.period}>
      <ul>
        {snapshot.status.usage.map((period, at) => (
          <li key={period.id}>
            <a
              href={`${prefix}${addressOf(at, period)}`}
              aria-current={period === current ? "true" : undefined}
            >
              {periodTitle(period, text.live.chart)}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}

function pageOf(context: Context, period: Period, at: number): Page {
  const { snapshot, text } = context;
  const live = context.live("status", { period: period.id });
  const { parts, chart, facts } = drawStatus(snapshot.status, live);
  return {
    path: addressOf(at, period),
    canonical: PATHS.status,
    section: PATHS.status,
    title: text.name,
    summary: text.status.summary,
    live,
    body: (
      <>
        <div className="bar">
          <Drawn of={named({ parts })} />
          <Buttons {...context} />
        </div>
        <Drawn of={named({ reading: reading(live, "read") })} />
        <Periods context={context} current={period} />
        <Drawn of={named({ chart, facts })} />
      </>
    ),
  };
}

export const statusPages = (context: Context): Page[] =>
  context.snapshot.status.usage.map((period, at) => pageOf(context, period, at));
