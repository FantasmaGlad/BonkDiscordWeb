// SPDX-License-Identifier: MIT
// SPDX-FileCopyrightText: 2026 FantasmaGlad

import { EN, type Text } from "./en.ts";

export type Language = { code: string; tag: string; locale: string; name: string; text: Text };

export const LANGUAGES: readonly [Language, ...Language[]] = [
  { code: "en", tag: "en", locale: "en_US", name: "English", text: EN },
];

export const DEFAULT = LANGUAGES[0].code;

export const prefixOf = ({ code }: Language): string => (code === DEFAULT ? "" : `/${code}`);
