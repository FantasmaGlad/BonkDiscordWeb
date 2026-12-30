// SPDX-License-Identifier: MIT
// SPDX-FileCopyrightText: 2026 FantasmaGlad

import type { Cli } from "../contract/cli.ts";
import { PATHS } from "../site/links.ts";
import type { Context, Page } from "../site/page.ts";
import { turns } from "../site/pager.ts";
import { listing, Pager } from "./listing.tsx";

const SIZE = 6;

const Rows = ({ shown }: { shown: Cli["discord"] }) => (
  <ul className="rows">
    {shown.map(({ name, summary, options }) => (
      <li key={name}>
        <strong>
          <code>{[`/${name}`, ...options.map(([option]) => option)].join(" ")}</code>
        </strong>
        <span>{summary}</span>
      </li>
    ))}
  </ul>
);

export const discordPages = (context: Context): Page[] =>
  listing(context, {
    base: PATHS.discord,
    ...context.text.discord,
    listed: true,
    turns: turns(context.snapshot.cli.discord, SIZE),
    show: (turn) => (
      <>
        <Rows shown={turn.items} />
        <Pager context={context} base={PATHS.discord} turn={turn} />
      </>
    ),
  });
