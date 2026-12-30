// SPDX-License-Identifier: MIT
// SPDX-FileCopyrightText: 2026 FantasmaGlad

import { type Language, prefixOf } from "../texts/languages.ts";
import { type Link, MAIN, SECTIONS, SHORT } from "./links.ts";
import { isListed, type Page } from "./page.ts";

type ItemsProps = { links: readonly Link[]; language: Language; current?: string };

export function Items({ links, language, current }: ItemsProps) {
  const prefix = prefixOf(language);
  return (
    <ul>
      {links.map(({ to, label }) => (
        <li key={to}>
          <a
            href={to.startsWith("/") ? `${prefix}${to}` : to}
            aria-current={to === current ? "page" : undefined}
          >
            {language.text.links[label]}
          </a>
        </li>
      ))}
    </ul>
  );
}

export function Sections({ language, current }: Omit<ItemsProps, "links">) {
  return SECTIONS.map(({ title, links }) => (
    <div key={title}>
      <h2>{language.text.sections[title]}</h2>
      <Items links={links} language={language} {...(current && { current })} />
    </div>
  ));
}

export function Header({ language, current }: { language: Language; current: string }) {
  const { text } = language;
  return (
    <header>
      <a className="brand" href={`${prefixOf(language)}/`}>
        <img src="/logo.svg" alt="" width="28" height="28" />
        <strong>Bonk</strong> {text.brand}
      </a>
      <nav aria-label={text.navigation.main}>
        <Items links={MAIN} language={language} current={current} />
      </nav>
    </header>
  );
}

type LanguagesProps = { page: Page; language: Language; languages: readonly Language[] };

function Languages({ page, language, languages }: LanguagesProps) {
  const others = languages.filter(({ code }) => code !== language.code);
  if (others.length === 0) return null;
  const path = isListed(page) ? page.path : "/";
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

export function Footer({ current, ...shown }: LanguagesProps & { current: string }) {
  const { language } = shown;
  const { navigation } = language.text;
  return (
    <footer>
      <nav className="columns" aria-label={navigation.sections}>
        <Sections language={language} />
      </nav>
      <nav className="short" aria-label={navigation.more}>
        <Items links={SHORT} language={language} current={current} />
      </nav>
      <Languages {...shown} />
    </footer>
  );
}
