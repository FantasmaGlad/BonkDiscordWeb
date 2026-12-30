// SPDX-License-Identifier: MIT
// SPDX-FileCopyrightText: 2026 FantasmaGlad

import { DEFAULT, type Language, prefixOf } from "../texts/languages.ts";
import { BOT } from "./links.ts";
import { unmarked } from "./marked.ts";
import { isListed } from "./page.ts";
import { canonicalOf, type Place, structured } from "./structured.ts";
import { documentTitle } from "./title.ts";

export type Files = { style: string; script: string };
type HeadProps = { place: Place; languages: readonly Language[]; files: Files };

const INDEXED = "index, follow, max-snippet:-1, max-image-preview:large";

function Alternates({ place, languages }: Omit<HeadProps, "files">) {
  const { page, root } = place;
  if (languages.length === 1 || !isListed(page)) return null;
  const others = languages.map((language) => ({
    code: language.code,
    tag: language.tag,
    href: `${root}${prefixOf(language)}${page.path}`,
  }));
  const home = others.find(({ code }) => code === DEFAULT);
  return (
    <>
      {others.map(({ code, tag, href }) => (
        <link key={code} rel="alternate" hrefLang={tag} href={href} />
      ))}
      {home && <link rel="alternate" hrefLang="x-default" href={home.href} />}
    </>
  );
}

function Preview({ place, languages }: Omit<HeadProps, "files">) {
  const { page, language, root } = place;
  const { text } = language;
  const others = languages.filter(({ code }) => code !== language.code);
  return (
    <>
      <meta property="og:type" content="website" />
      <meta property="og:site_name" content={text.name} />
      <meta property="og:title" content={documentTitle(page, text.name)} />
      <meta property="og:description" content={unmarked(page.summary)} />
      <meta property="og:url" content={canonicalOf(place)} />
      <meta property="og:locale" content={language.locale} />
      {others.map(({ code, locale }) => (
        <meta key={code} property="og:locale:alternate" content={locale} />
      ))}
      <meta property="og:image" content={`${root}/share.png`} />
      <meta property="og:image:width" content="1280" />
      <meta property="og:image:height" content="640" />
      <meta property="og:image:alt" content={text.image} />
      <meta name="twitter:card" content="summary_large_image" />
    </>
  );
}

function Icons() {
  return (
    <>
      <link rel="icon" href="/favicon.ico" sizes="48x48" />
      <link rel="icon" href="/logo.svg" type="image/svg+xml" />
      <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
    </>
  );
}

function Feeds({ text }: { text: Language["text"] }) {
  const atom = { rel: "alternate", type: "application/atom+xml" };
  return (
    <>
      <link {...atom} title={text.feeds.catalog} href={`${BOT}/catalog.atom`} />
      <link {...atom} title={text.feeds.incidents} href={`${BOT}/incidents.atom`} />
    </>
  );
}

function Structured({ place }: { place: Place }) {
  const data = JSON.stringify(structured(place)).replaceAll("<", "\\u003c");
  return (
    <script
      type="application/ld+json"
      // biome-ignore lint/security/noDangerouslySetInnerHtml: JSON data, with < escaped.
      dangerouslySetInnerHTML={{ __html: data }}
    />
  );
}

export function Head({ place, languages, files }: HeadProps) {
  const { page, language } = place;
  return (
    <head>
      <meta charSet="utf-8" />
      <meta name="viewport" content="width=device-width, initial-scale=1" />
      <meta name="color-scheme" content="light dark" />
      <meta name="theme-color" content="#faf7f2" media="(prefers-color-scheme: light)" />
      <meta name="theme-color" content="#17151b" media="(prefers-color-scheme: dark)" />
      <title>{documentTitle(page, language.text.name)}</title>
      <meta name="description" content={unmarked(page.summary)} />
      <meta name="robots" content={page.listed === false ? "noindex, follow" : INDEXED} />
      <link rel="canonical" href={canonicalOf(place)} />
      <Alternates place={place} languages={languages} />
      <Icons />
      <Feeds text={language.text} />
      <link rel="stylesheet" href={files.style} />
      {page.live && <script src={files.script} defer />}
      <Preview place={place} languages={languages} />
      <Structured place={place} />
    </head>
  );
}
