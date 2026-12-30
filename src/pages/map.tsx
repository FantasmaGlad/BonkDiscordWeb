// SPDX-License-Identifier: MIT
// SPDX-FileCopyrightText: 2026 FantasmaGlad

import { PATHS } from "../site/links.ts";
import { Sections } from "../site/navigation.tsx";
import type { Context, Page } from "../site/page.ts";

export const mapPages = ({ language, text }: Context): Page[] => [
  {
    path: PATHS.map,
    ...text.map,
    body: (
      <div className="columns map">
        <Sections language={language} place={{ path: PATHS.map, section: PATHS.map }} />
      </div>
    ),
  },
];
