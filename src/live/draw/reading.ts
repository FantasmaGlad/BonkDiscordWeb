// SPDX-License-Identifier: MIT
// SPDX-FileCopyrightText: 2026 FantasmaGlad

import { type Element, element } from "../../site/element.ts";
import { fill } from "../../site/fill.ts";
import { stamp } from "../../site/moment.ts";
import type { Settings } from "../settings.ts";

export type State = keyof Settings["text"]["reading"];

const FAILURES: readonly State[] = ["silent", "limited", "unknown", "unpublished"];

export function reading({ text, taken }: Settings, state: State): Element {
  const failed = FAILURES.includes(state);
  const attributes = {
    class: failed ? "note failure" : "note",
    role: "status",
    "aria-live": failed ? "polite" : "off",
  };
  return element("p", attributes, fill(text.reading[state], { when: stamp(taken) }));
}
