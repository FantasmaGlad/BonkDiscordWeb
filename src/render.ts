// SPDX-License-Identifier: MIT
// SPDX-FileCopyrightText: 2026 FantasmaGlad

import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { PAGES } from "./pages/index.ts";
import { fileOf } from "./site/address.ts";
import { robots, sitemap } from "./site/crawlers.ts";
import { documentOf } from "./site/document.tsx";
import { siteOf } from "./site/site.ts";
import { stylesheet } from "./site/stylesheet.ts";
import { loadSnapshot, SAMPLE } from "./snapshot/snapshot.ts";
import { LANGUAGES } from "./texts/languages.ts";

const OUTPUT = "dist";

function write(file: string, content: string): void {
  const target = join(OUTPUT, file);
  mkdirSync(dirname(target), { recursive: true });
  writeFileSync(target, content);
}

const versioned = (file: string, content: string): string =>
  `/${file}?${createHash("sha256").update(content).digest("hex").slice(0, 12)}`;

const [source = SAMPLE, commit] = process.argv.slice(2);
const snapshot = loadSnapshot(source);
const root = snapshot.service.site;
const site = siteOf(snapshot, LANGUAGES, PAGES);
const style = stylesheet();
const script = readFileSync(join(OUTPUT, "live.js"), "utf8");
const files = { style: versioned("style.css", style), script: versioned("live.js", script) };

for (const located of site) {
  write(fileOf(located.path), documentOf(located, { root, languages: LANGUAGES, files }));
}
write("style.css", style);
write("robots.txt", robots(root));
write("sitemap.xml", sitemap(root, site));
write("snapshot.json", `${JSON.stringify({ commit, ...snapshot })}\n`);
console.log(`${source}: ${site.length} pages`);
