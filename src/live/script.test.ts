// SPDX-License-Identifier: MIT
// SPDX-FileCopyrightText: 2026 FantasmaGlad

import { readdirSync, readFileSync } from "node:fs";
import { dirname, join, normalize } from "node:path";
import { expect, it } from "vitest";

function reached(file: string, known = new Set<string>()): Set<string> {
  if (known.has(file)) return known;
  known.add(file);
  const imports = readFileSync(file, "utf8").matchAll(
    /^(?:import|\} from) (?!type).*?"([^"]+)";$/gm,
  );
  for (const [, to = ""] of imports) {
    if (!to.startsWith(".")) throw new Error(`${file} imports the library ${to}`);
    reached(normalize(join(dirname(file), to)), known);
  }
  return known;
}

it("is served without a library, a page or a language", () => {
  const files = [...reached("src/live/main.ts")];
  expect(files).toContain("src/live/draw/chart.ts");
  expect(files.filter((file) => /^src\/(pages|snapshot|texts)\/|\.tsx$/.test(file))).toEqual([]);
});

it("never writes markup from a text", () => {
  const files = readdirSync("src/live", { recursive: true, encoding: "utf8" });
  for (const file of files.filter((file) => /^(?!.*\.test\.).*\.ts$/.test(file))) {
    expect(readFileSync(join("src/live", file), "utf8"), file).not.toMatch(
      /innerHTML|outerHTML|insertAdjacentHTML|document\.write|eval\(/,
    );
  }
});
