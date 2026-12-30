// SPDX-License-Identifier: MIT
// SPDX-FileCopyrightText: 2026 FantasmaGlad

import {
  answer,
  type Content,
  ContractError,
  exactly,
  list,
  name,
  object,
  pair,
  type Reader,
  some,
  text,
  whole,
  words,
} from "./shape.ts";

const USAGE = "Usage: ";

const usage: Reader<string> = (value, field) => {
  const line = text(value, field)
    .split("\n")
    .find((line) => line.startsWith(USAGE));
  if (line === undefined) throw new ContractError(field, `a line "${USAGE}"`, value);
  return line;
};

export const CLI = answer(
  "/api/cli",
  object({
    schema_version: exactly(1),
    bonk: text,
    discord: some(object({ name: text, summary: text, options: list(pair(text, text)) })),
    machines: some(object({ id: name, title: text, summary: text })),
    samples: some(text),
    commands: some(object({ command: words, summary: text, help: usage })),
    refused: list(object({ command: text })),
    errors: some(
      object({ code: name, title: text, causes: some(text), remedy: text, exit_code: whole }),
    ),
  }),
);

export type Cli = Content<typeof CLI>;
export type Command = Cli["commands"][number];
export type Code = Cli["errors"][number];

export const usageOf = (command: Command): string => command.help.slice(USAGE.length);
