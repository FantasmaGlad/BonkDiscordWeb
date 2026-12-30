// SPDX-License-Identifier: MIT
// SPDX-FileCopyrightText: 2026 FantasmaGlad

import { PATHS } from "../site/links.ts";
import type { Context, Page } from "../site/page.ts";

export const missingPages = ({ text, prefix }: Context): Page[] => [
  {
    path: PATHS.missing,
    ...text.missing,
    listed: false,
    body: (
      <p>
        <a href={`${prefix}${PATHS.map}`}>{text.links.map}</a>
      </p>
    ),
  },
];
