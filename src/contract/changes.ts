// SPDX-License-Identifier: MIT
// SPDX-FileCopyrightText: 2026 FantasmaGlad

import {
  among,
  answer,
  type Content,
  exactly,
  link,
  list,
  object,
  optional,
  positive,
  some,
  text,
} from "./shape.ts";

export const KINDS = [
  "system_added",
  "system_removed",
  "version",
  "hash",
  "address",
  "channel",
  "added",
  "removed",
  "offered",
  "withdrawn",
  "link_down",
  "link_back",
] as const;
export type Kind = (typeof KINDS)[number];

const change = object({
  kind: among(KINDS),
  title: text,
  arch: optional(text),
  before: optional(text),
  after: optional(text),
  url: optional(link),
  sha256: optional(text),
});

export const CHANGES = answer(
  "/api/changes",
  object({
    schema_version: exactly(1),
    page: positive,
    pages: positive,
    publications: list(object({ sequence: positive, changes: some(change) })),
  }),
);

export type Changes = Content<typeof CHANGES>;
export type Publication = Changes["publications"][number];
export type Change = Publication["changes"][number];
