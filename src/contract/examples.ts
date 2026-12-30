// SPDX-License-Identifier: MIT
// SPDX-FileCopyrightText: 2026 FantasmaGlad

import {
  among,
  answer,
  type Content,
  exactly,
  name,
  nullable,
  object,
  some,
  text,
  whole,
  words,
} from "./shape.ts";

export const ENDINGS = ["exit", "output", "resource"] as const;
export type Ending = (typeof ENDINGS)[number];

const played = {
  machine: name,
  run: text,
  transcript: text,
  exit_code: nullable(whole),
  ending: among(ENDINGS),
};

export const EXAMPLES = answer(
  "/api/examples",
  object({
    schema_version: exactly(1),
    bonk: text,
    commands: some(object({ command: words, ...played })),
    machines: some(object(played)),
  }),
);

export type Examples = Content<typeof EXAMPLES>;
export type Played = Examples["machines"][number];
