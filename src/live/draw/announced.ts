// SPDX-License-Identifier: MIT
// SPDX-FileCopyrightText: 2026 FantasmaGlad

import type { Changes } from "../../contract/changes.ts";
import { announced } from "../../site/address.ts";
import { element } from "../../site/element.ts";
import type { Parts } from "../../site/part.ts";
import { titleBlock } from "../../site/title.ts";
import type { Settings } from "../settings.ts";
import { changeTurns, publicationHeading, publicationRows } from "./publication.ts";
import { reading } from "./reading.ts";

export function drawAnnounced({ publications }: Changes, settings: Settings): Parts {
  const { text, prefix, at = 0, page = 1 } = settings;
  const publication = publications.find(({ sequence }) => sequence === at);
  const turn = publication && changeTurns(publication)[page - 1];
  if (publication === undefined || turn === undefined) {
    return { reading: reading(settings, "unpublished") };
  }
  const addressOf = (number: number) => `${prefix}${announced(at, number)}`;
  return {
    title: titleBlock(publicationHeading(publication, turn, text), prefix),
    list: element("div", { class: "whole" }, ...publicationRows(turn, addressOf, text)),
  };
}
