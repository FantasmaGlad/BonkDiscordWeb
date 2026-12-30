// SPDX-License-Identifier: MIT
// SPDX-FileCopyrightText: 2026 FantasmaGlad

import { Drawn } from "../site/drawn.tsx";
import { fill } from "../site/fill.ts";
import { PATHS } from "../site/links.ts";
import { marked } from "../site/marked.ts";
import type { Context, Page } from "../site/page.ts";

function Invitation({ invite, text }: { invite: string; text: Context["text"] }) {
  return (
    <>
      <p>
        <a className="button" href={invite}>
          {text.join.open}
        </a>
      </p>
      <p className="note">
        <Drawn of={marked(fill(text.join.invitation, { invite }))} />
      </p>
    </>
  );
}

export function joinPages({ snapshot, text }: Context): Page[] {
  const { invite } = snapshot.service;
  const { title, summary, none } = text.join;
  const body = invite === null ? <p>{none}</p> : <Invitation invite={invite} text={text} />;
  return [{ path: PATHS.join, title, summary, listed: invite !== null, body }];
}
