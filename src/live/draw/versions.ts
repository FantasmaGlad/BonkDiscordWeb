// SPDX-License-Identifier: MIT
// SPDX-FileCopyrightText: 2026 FantasmaGlad

import type { Status } from "../../contract/status.ts";
import { stamp } from "../../site/moment.ts";
import type { Settings } from "../settings.ts";
import { facts } from "./facts.ts";

export function drawVersions(status: Status, { text }: Settings) {
  const { versions, noData } = text;
  const known = (value: number | null) => (value === null ? noData : stamp(value));
  return {
    versions: facts(
      [
        [versions.bot, status.version],
        [versions.since, stamp(status.started)],
        [versions.botHash, status.sha256.bot],
        [versions.bonk, status.bonk],
        [versions.bonkHash, status.sha256.bonk],
        [versions.catalog, known(status.catalog.sequence)],
        [versions.expires, known(status.catalog.expires)],
      ],
      true,
    ),
  };
}
