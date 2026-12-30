// SPDX-License-Identifier: MIT
// SPDX-FileCopyrightText: 2026 FantasmaGlad

import { Drawn } from "../site/drawn.tsx";
import { BONK, DISCORD_TERMS, HOST_POLICY, LICENSE, PATHS } from "../site/links.ts";
import { marked } from "../site/marked.ts";
import type { Context, Page } from "../site/page.ts";

const LINKS = {
  license: LICENSE,
  security: BONK.security,
  discord: DISCORD_TERMS,
  host: HOST_POLICY,
};

type Part = Context["text"]["terms"]["parts"][number];

const Parts = ({ parts }: { parts: Part[] }) => (
  <div className="parts-of-text">
    {parts.map(({ title, text }, at) => (
      <details key={title} name="part" open={at === 0}>
        <summary>{title}</summary>
        {text.map((said) => (
          <p key={said}>
            <Drawn of={marked(said, LINKS)} />
          </p>
        ))}
      </details>
    ))}
  </div>
);

export const legalPages = ({ text }: Context): Page[] =>
  (["terms", "privacy"] as const).map((name) => {
    const { title, summary, parts } = text[name];
    return { path: PATHS[name], title, summary, listed: true, body: <Parts parts={parts} /> };
  });
