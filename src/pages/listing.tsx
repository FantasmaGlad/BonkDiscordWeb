// SPDX-License-Identifier: MIT
// SPDX-FileCopyrightText: 2026 FantasmaGlad

import type { ReactNode } from "react";
import { numbered } from "../site/address.ts";
import { Drawn } from "../site/drawn.tsx";
import type { Context, Page } from "../site/page.ts";
import { pager, summaryOf, type Turn, titleOf } from "../site/pager.ts";

type PagerProps = { context: Context; base: string; turn: Turn<unknown> };

type Listing<T> = {
  base: string;
  title: string;
  summary: string;
  listed?: boolean;
  turns: Turn<T>[];
  show: (turn: Turn<T>) => ReactNode;
};

export function Pager({ context, base, turn }: PagerProps) {
  const addressOf = (number: number) => `${context.prefix}${numbered(base, number)}`;
  return <Drawn of={pager(turn, addressOf, context.text.live.pager)} />;
}

export function listing<T>(context: Context, shown: Listing<T>): Page[] {
  const { base, title, summary, listed = false, turns, show } = shown;
  const text = context.text.live.pager;
  return turns.map((turn) => ({
    path: numbered(base, turn.number),
    section: base,
    title: titleOf(title, turn, text),
    summary: summaryOf(summary, turn, text),
    listed: listed && turn.number === 1,
    body: show(turn),
  }));
}
