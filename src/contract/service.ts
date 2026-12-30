// SPDX-License-Identifier: MIT
// SPDX-FileCopyrightText: 2026 FantasmaGlad

import { answer, type Content, exactly, link, nullable, object, positive, whole } from "./shape.ts";

export const SERVICE = answer(
  "/api/service",
  object({
    schema_version: exactly(1),
    site: link,
    invite: nullable(link),
    install: nullable(link),
    limits: object({ burst: positive, per_minute: positive }),
    tolerated_minutes: whole,
  }),
);

export type Service = Content<typeof SERVICE>;
