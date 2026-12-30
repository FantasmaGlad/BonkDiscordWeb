// SPDX-License-Identifier: MIT
// SPDX-FileCopyrightText: 2026 FantasmaGlad

import { renderToStaticMarkup } from "react-dom/server";
import type { Language } from "../texts/languages.ts";
import type { Files } from "./head.tsx";
import { Layout } from "./layout.tsx";
import type { Located } from "./site.ts";

export type Setting = { root: string; languages: readonly Language[]; files: Files };

export const documentOf = ({ page, language }: Located, setting: Setting): string =>
  `<!doctype html>\n${renderToStaticMarkup(<Layout page={page} language={language} {...setting} />)}\n`;
