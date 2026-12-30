// SPDX-License-Identifier: MIT
// SPDX-FileCopyrightText: 2026 FantasmaGlad

import type { Text } from "../texts/en.ts";

export type LiveText = Text["live"];

export type Settings = {
  view: "status" | "usage" | "versions" | "incidents" | "catalog";
  tag: string;
  prefix: string;
  name: string;
  taken: number;
  text: LiveText;
  period?: string;
  page?: number;
  latest?: number;
  at?: number;
};
