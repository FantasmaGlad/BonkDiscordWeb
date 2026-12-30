// SPDX-License-Identifier: MIT
// SPDX-FileCopyrightText: 2026 FantasmaGlad

import { type Command, usageOf } from "../contract/cli.ts";
import { commandPath } from "../site/address.ts";
import { Drawn } from "../site/drawn.tsx";
import { fill } from "../site/fill.ts";
import { BONK, PATHS } from "../site/links.ts";
import { marked, unmarked } from "../site/marked.ts";
import type { Context, Page } from "../site/page.ts";
import { turns } from "../site/pager.ts";
import { listing, Pager } from "./listing.tsx";
import { Run } from "./played.tsx";

const SIZE = 18;

function Tiles({ prefix, shown }: { prefix: string; shown: Command[] }) {
  return (
    <ul className="tiles">
      {shown.map(({ command, summary }) => (
        <li key={command}>
          <a href={`${prefix}${commandPath(command)}`} title={unmarked(summary)}>
            <code>{command}</code>
          </a>
        </li>
      ))}
    </ul>
  );
}

function lists(context: Context, commands: Command[]): Page[] {
  const { snapshot, text, prefix } = context;
  const { bonk, refused } = snapshot.cli;
  const names = refused.map(({ command }) => command).join(", ");
  const base = PATHS.commands;
  return listing(context, {
    base,
    title: text.commands.title,
    summary: fill(text.commands.summary, { version: bonk }),
    listed: true,
    turns: turns(commands, SIZE),
    show: (turn) => (
      <>
        <Tiles prefix={prefix} shown={turn.items} />
        <Pager context={context} base={base} turn={turn} />
        <p className="note">{fill(text.commands.refused, { commands: names })}</p>
      </>
    ),
  });
}

function detail(context: Context, command: Command): Page {
  const { snapshot, text } = context;
  const played = snapshot.examples.commands.find((example) => example.command === command.command);
  const title = `bonk ${command.command}`;
  return {
    path: commandPath(command.command),
    title,
    summary: fill(text.commands.one, { title, summary: command.summary }),
    parent: { path: PATHS.commands, title: text.commands.title },
    listed: played !== undefined,
    body: (
      <>
        <p>
          <code>{usageOf(command)}</code>
        </p>
        {played ? <Run context={context} played={played} /> : <p>{text.commands.none}</p>}
        <p className="note">
          <Drawn of={marked(text.commands.more, { reference: BONK.commands })} />
        </p>
      </>
    ),
  };
}

export function commandPages(context: Context): Page[] {
  const { commands } = context.snapshot.cli;
  const isGroup = ({ command }: Command) =>
    commands.some((other) => other.command.startsWith(`${command} `));
  const own = commands.filter((command) => !isGroup(command));
  return [...lists(context, own), ...own.map((command) => detail(context, command))];
}
