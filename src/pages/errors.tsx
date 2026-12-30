// SPDX-License-Identifier: MIT
// SPDX-FileCopyrightText: 2026 FantasmaGlad

import type { Code } from "../contract/cli.ts";
import { errorPath } from "../site/address.ts";
import { Drawn } from "../site/drawn.tsx";
import { fill } from "../site/fill.ts";
import { PATHS } from "../site/links.ts";
import { marked } from "../site/marked.ts";
import type { Context, Page } from "../site/page.ts";
import { turns } from "../site/pager.ts";
import { listing, Pager } from "./listing.tsx";

const SIZE = 10;
const MANY_CAUSES = 4;

const NEXT_SENTENCE = /(?<=\.)\s+(?=[A-Z`])/;

type AdviceProps = { text: Context["text"]; code: Code };

const sentencesOf = ({ remedy }: Code): string[] => remedy.split(NEXT_SENTENCE);

const Causes = ({ causes }: { causes: string[] }) => (
  <ul className="points">
    {causes.map((cause) => (
      <li key={cause}>
        <Drawn of={marked(cause)} />
      </li>
    ))}
  </ul>
);

const Remedy = ({ remedy }: { remedy: string }) => (
  <p>
    <Drawn of={marked(remedy)} />
  </p>
);

const Folded = ({ text, code }: AdviceProps) => (
  <>
    <h2 className="hidden">{text.errors.advice}</h2>
    <div className="parts-of-text">
      <details name="part" open>
        <summary>{text.errors.remedy}</summary>
        <Remedy remedy={code.remedy} />
      </details>
      <details name="part">
        <summary>{text.errors.causes}</summary>
        <Causes causes={code.causes} />
      </details>
    </div>
  </>
);

const Unfolded = ({ text, code }: AdviceProps) => (
  <>
    <h2>{text.errors.causes}</h2>
    <Causes causes={code.causes} />
    {sentencesOf(code).length > 1 && (
      <>
        <h2>{text.errors.remedy}</h2>
        <Remedy remedy={code.remedy} />
      </>
    )}
  </>
);

function detail({ text }: Context, code: Code): Page {
  const Advice = code.causes.length > MANY_CAUSES ? Folded : Unfolded;
  const [remedy = ""] = sentencesOf(code);
  const values = { code: code.code, title: code.title, exit: code.exit_code, remedy };
  return {
    path: errorPath(code.code),
    title: fill(text.errors.one, values),
    summary: fill(text.errors.oneSummary, values),
    parent: { path: PATHS.errors, title: text.errors.title },
    listed: true,
    body: (
      <>
        <Advice text={text} code={code} />
        <p className="note">
          <Drawn of={marked(fill(text.errors.more, values))} />
        </p>
      </>
    ),
  };
}

const Rows = ({ prefix, shown }: { prefix: string; shown: Code[] }) => (
  <ul className="rows">
    {shown.map(({ code, title }) => (
      <li key={code}>
        <a href={`${prefix}${errorPath(code)}`}>
          <code>{code}</code> <Drawn of={marked(title)} />
        </a>
      </li>
    ))}
  </ul>
);

export function errorPages(context: Context): Page[] {
  const { snapshot, text, prefix } = context;
  const { errors } = snapshot.cli;
  const base = PATHS.errors;
  const lists = listing(context, {
    base,
    title: text.errors.title,
    summary: text.errors.summary,
    listed: true,
    turns: turns(errors, SIZE),
    show: (turn) => (
      <>
        <Rows prefix={prefix} shown={turn.items} />
        <Pager context={context} base={base} turn={turn} />
      </>
    ),
  });
  return [...lists, ...errors.map((code) => detail(context, code))];
}
