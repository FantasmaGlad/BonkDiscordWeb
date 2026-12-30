// SPDX-License-Identifier: MIT
// SPDX-FileCopyrightText: 2026 FantasmaGlad

import { type Element, element } from "../../site/element.ts";
import { fill } from "../../site/fill.ts";
import { stamp } from "../../site/moment.ts";
import type { Settings } from "../settings.ts";

export type State = keyof Settings["text"]["reading"];

const FAILURES: readonly State[] = ["silent", "unknown", "unpublished"];

export const reading = ({ text, taken }: Settings, state: State): Element =>
  element(
    "p",
    { class: FAILURES.includes(state) ? "note failure" : "note", role: "status" },
    fill(text.reading[state], { when: stamp(taken) }),
  );
