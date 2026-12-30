// SPDX-License-Identifier: MIT
// SPDX-FileCopyrightText: 2026 FantasmaGlad

import { type Language, prefixOf } from "../texts/languages.ts";
import { type Link, MAIN, PATHS, SECTIONS, SHORT } from "./links.ts";
import type { Page } from "./page.ts";

export type Place = { path: string; section: string };
type ItemsProps = { links: readonly Link[]; language: Language; place?: Place };

function markOf(to: string, place: Place | undefined): "page" | "true" | undefined {
  if (to === place?.path) return "page";
  return to === place?.section ? "true" : undefined;
}

export function Items({ links, language, place }: ItemsProps) {
  const prefix = prefixOf(language);
  return (
    <ul>
      {links.map(({ to, label }) => (
        <li key={to}>
          <a href={to.startsWith("/") ? `${prefix}${to}` : to} aria-current={markOf(to, place)}>
            {language.text.links[label]}
          </a>
        </li>
      ))}
    </ul>
  );
}

export function Sections({ language, place }: Omit<ItemsProps, "links">) {
  return SECTIONS.map(({ title, links }) => (
    <div key={title}>
      <h2>{language.text.sections[title]}</h2>
      <Items links={links} language={language} {...(place && { place })} />
    </div>
  ));
}

export function Header({ language, place }: { language: Language; place: Place }) {
  const { text } = language;
  return (
    <header>
      <a className="brand" href={`${prefixOf(language)}/`}>
        <img src="/logo.svg" alt="" width="28" height="28" />
        <strong>Bonk</strong> {text.brand}
      </a>
      <nav aria-label={text.navigation.main}>
        <Items links={MAIN} language={language} place={place} />
      </nav>
    </header>
  );
}

type LanguagesProps = { page: Page; language: Language; languages: readonly Language[] };

function Languages({ page, language, languages }: LanguagesProps) {
  const others = languages.filter(({ code }) => code !== language.code);
  if (others.length === 0) return null;
  const path = page.path === PATHS.missing ? PATHS.status : page.path;
  return (
    <nav aria-label={language.text.navigation.languages}>
      <ul>
        {others.map((other) => (
          <li key={other.code}>
            <a href={`${prefixOf(other)}${path}`} lang={other.tag} hrefLang={other.tag}>
              {other.name}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}

export function Footer({ place, ...shown }: LanguagesProps & { place: Place }) {
  const { language } = shown;
  const { navigation } = language.text;
  return (
    <footer>
      <nav className="columns" aria-label={navigation.sections}>
        <Sections language={language} />
      </nav>
      <nav className="short" aria-label={navigation.more}>
        <Items links={SHORT} language={language} place={place} />
      </nav>
      <Languages {...shown} />
    </footer>
  );
}
