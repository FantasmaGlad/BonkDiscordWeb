// SPDX-License-Identifier: MIT
// SPDX-FileCopyrightText: 2026 FantasmaGlad

import type { Incident, Incidents } from "../../contract/incidents.ts";
import { type Element, paragraph } from "../../site/element.ts";
import { fill } from "../../site/fill.ts";
import { minuteOf, stamp } from "../../site/moment.ts";
import { turns } from "../../site/pager.ts";
import type { LiveText, Settings } from "../settings.ts";
import { table } from "./table.ts";

const SIZE = 8;

function lasted({ started, ended }: Incident, text: LiveText["incidents"]): string {
  if (ended === null) return text.open;
  const total = Math.max(0, minuteOf(ended) - minuteOf(started));
  const [hours, minutes] = [Math.floor(total / 60), total % 60];
  return hours === 0 ? fill(text.minutes, { minutes }) : fill(text.hours, { hours, minutes });
}

export const incidentTurns = ({ incidents }: Incidents) =>
  turns(
    incidents.toSorted((a, b) => minuteOf(b.started) - minuteOf(a.started)),
    SIZE,
  );

function rows(shown: Incident[], text: LiveText): Element {
  const { start, part, duration } = text.incidents;
  return table(
    [start, part, duration],
    shown.map((incident) => ({
      id: `${incident.part}-${minuteOf(incident.started)}`,
      cells: [
        stamp(minuteOf(incident.started) * 60),
        text.parts[incident.part],
        lasted(incident, text.incidents),
      ],
    })),
  );
}

export function drawIncidents(incidents: Incidents, { text, page = 1 }: Settings) {
  const shown = incidentTurns(incidents)[page - 1]?.items ?? [];
  return {
    incidents: shown.length === 0 ? paragraph(text.incidents.none) : rows(shown, text),
  };
}
