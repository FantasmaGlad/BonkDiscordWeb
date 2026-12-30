// SPDX-License-Identifier: MIT
// SPDX-FileCopyrightText: 2026 FantasmaGlad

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
  const current = page.section ?? page.parent?.path ?? page.path;
  const title = titleBlock(page, prefixOf(language));
  return (
    <html lang={language.tag}>
      <Head place={{ page, language, root }} languages={languages} files={files} />
      <body>
        <Header language={language} current={current} />
        <main data-live={page.live && JSON.stringify(page.live)}>
          <Drawn of={page.live ? named({ title }) : [title]} />
          {page.body}
        </main>
        <Footer page={page} language={language} languages={languages} current={current} />
      </body>
    </html>
  );
}
