// SPDX-License-Identifier: MIT
// SPDX-FileCopyrightText: 2026 FantasmaGlad

import type { PageBuilder } from "../site/page.ts";
import { catalogPages } from "./catalog.tsx";
import { commandPages } from "./commands.tsx";
import { developersPages } from "./developers.tsx";
import { discordPages } from "./discord.tsx";
import { errorPages } from "./errors.tsx";
import { incidentsPages } from "./incidents.tsx";
import { joinPages } from "./join.tsx";
import { legalPages } from "./legal.tsx";
import { machinePages } from "./machines.tsx";
import { mapPages } from "./map.tsx";
import { missingPages } from "./missing.tsx";
import { statusPages } from "./status.tsx";
import { usagePages } from "./usage.tsx";
import { versionsPages } from "./versions.tsx";

export const PAGES: readonly PageBuilder[] = [
  statusPages,
  usagePages,
  incidentsPages,
  versionsPages,
  joinPages,
  commandPages,
  errorPages,
  machinePages,
  discordPages,
  catalogPages,
  developersPages,
  legalPages,
  mapPages,
  missingPages,
];
