// SPDX-License-Identifier: MIT
// SPDX-FileCopyrightText: 2026 FantasmaGlad

import { reading } from "../live/draw/reading.ts";
import { type Language, prefixOf } from "../texts/languages.ts";
import { Drawn } from "./drawn.tsx";
import { type Files, Head } from "./head.tsx";
import { Footer, Header } from "./navigation.tsx";
import type { Page } from "./page.ts";
import { named } from "./part.ts";
import { titleBlock } from "./title.ts";

type LayoutProps = {
  page: Page;
  language: Language;
  languages: readonly Language[];
  root: string;
  files: Files;
};

export function Layout({ page, language, languages, root, files }: LayoutProps) {
  const { path, live, body } = page;
  const place = { path, section: page.section ?? page.parent?.path ?? path };
  const title = titleBlock(page, prefixOf(language));
  const top = live === undefined ? [title] : named({ title, reading: reading(live, "read") });
  return (
    <html lang={language.tag}>
      <Head place={{ page, language, root }} languages={languages} files={files} />
      <body>
        <Header language={language} place={place} />
        <main data-live={live && JSON.stringify(live)}>
          <Drawn of={top} />
          {body}
        </main>
        <Footer page={page} language={language} languages={languages} place={place} />
      </body>
    </html>
  );
}
