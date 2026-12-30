// SPDX-License-Identifier: MIT
// SPDX-FileCopyrightText: 2026 FantasmaGlad

import type { ReactNode } from "react";
import type { Settings } from "../live/settings.ts";
import type { Snapshot } from "../snapshot/snapshot.ts";
import type { Language } from "../texts/languages.ts";
import type { Crumb } from "./title.ts";

export type Page = {
  path: string;
  title: string;
  summary: string;
  body: ReactNode;
  parent?: Crumb | undefined;
  section?: string;
  canonical?: string;
  listed?: boolean;
  changed?: number;
  live?: Settings;
};

export type Context = {
  snapshot: Snapshot;
  language: Language;
  text: Language["text"];
  prefix: string;
  live: (view: Settings["view"], more?: Partial<Settings>) => Settings;
};

export type PageBuilder = (context: Context) => Page[];

export const isListed = ({ path, canonical, listed }: Page): boolean =>
  listed !== false && (canonical ?? path) === path;
