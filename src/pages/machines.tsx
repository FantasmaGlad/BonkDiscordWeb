// SPDX-License-Identifier: MIT
// SPDX-FileCopyrightText: 2026 FantasmaGlad

import type { Cli } from "../contract/cli.ts";
import { machinePath } from "../site/address.ts";
import { Drawn } from "../site/drawn.tsx";
import { element, type Leaf } from "../site/element.ts";
import { fill } from "../site/fill.ts";
import { PATHS } from "../site/links.ts";
import type { Context, Page } from "../site/page.ts";
import { Run } from "./played.tsx";

function filesOf({ snapshot, text }: Context): Leaf[] {
  const [before = "", after = ""] = text.machines.files.split("{files}");
  const names = snapshot.cli.samples.flatMap((name, at) => [
    ...(at === 0 ? [] : [", "]),
    element("code", {}, name),
  ]);
  return [before, ...names, after];
}

function list(context: Context): Page {
  const { snapshot, text, prefix } = context;
  return {
    path: PATHS.machines,
    title: text.machines.title,
    summary: text.machines.summary,
    listed: true,
    body: (
      <>
        <ul className="rows">
          {snapshot.cli.machines.map(({ id, title, summary }) => (
            <li key={id}>
              <a href={`${prefix}${machinePath(id)}`}>{title}</a>
              <span>{summary}</span>
            </li>
          ))}
        </ul>
        <p className="note">
          <Drawn of={filesOf(context)} />
        </p>
      </>
    ),
  };
}

function detail(context: Context, { id, title, summary }: Cli["machines"][number]): Page {
  const { snapshot, text } = context;
  const played = snapshot.examples.machines.find(({ machine }) => machine === id);
  if (played === undefined) throw new Error(`the machine ${id} has no example`);
  return {
    path: machinePath(id),
    title,
    summary: fill(text.machines.one, { summary }),
    listed: true,
    parent: { path: PATHS.machines, title: text.machines.title },
    body: <Run context={context} played={played} />,
  };
}

export const machinePages = (context: Context): Page[] => [
  list(context),
  ...context.snapshot.cli.machines.map((machine) => detail(context, machine)),
];
