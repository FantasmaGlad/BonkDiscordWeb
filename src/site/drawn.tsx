// SPDX-License-Identifier: MIT
// SPDX-FileCopyrightText: 2026 FantasmaGlad

import { createElement, Fragment, type ReactNode } from "react";
import type { Leaf } from "./element.ts";

const PLAIN = /^(aria|data)-/;

function propertyOf(attribute: string): string {
  if (attribute === "class") return "className";
  if (PLAIN.test(attribute)) return attribute;
  return attribute.replace(/-([a-z])/g, (_, letter: string) => letter.toUpperCase());
}

function drawn(leaf: Leaf): ReactNode {
  if (typeof leaf === "string") return leaf;
  const attributes = Object.entries(leaf.attributes);
  const properties = attributes.map(([name, value]) => [propertyOf(name), value]);
  return createElement(leaf.tag, Object.fromEntries(properties), ...leaf.children.map(drawn));
}

export const Drawn = ({ of }: { of: Leaf[] }): ReactNode =>
  createElement(Fragment, null, ...of.map(drawn));
