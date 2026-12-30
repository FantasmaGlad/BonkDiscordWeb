// SPDX-License-Identifier: MIT
// SPDX-FileCopyrightText: 2026 FantasmaGlad

import type { Played } from "../contract/examples.ts";
import { machinePath } from "../site/address.ts";
import { Drawn } from "../site/drawn.tsx";
import { fill } from "../site/fill.ts";
import { marked } from "../site/marked.ts";
import type { Context } from "../site/page.ts";

export function Run({ context, played }: { context: Context; played: Played }) {
  const { text, prefix } = context;
  const { machine, ending, exit_code, transcript } = played;
  const end = fill(text.played.endings[ending], { code: exit_code ?? "" });
  const note = fill(text.played.machine, { ending: end, machine });
  return (
    <>
      {/* biome-ignore lint/a11y/noNoninteractiveTabindex: the output scrolls, by the keyboard too. */}
      <pre tabIndex={0}>{transcript}</pre>
      <p className="note">
        <Drawn of={marked(note, { machine: `${prefix}${machinePath(machine)}` })} />
      </p>
    </>
  );
}
