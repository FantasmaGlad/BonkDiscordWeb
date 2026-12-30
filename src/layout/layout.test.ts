// SPDX-License-Identifier: MIT
// SPDX-FileCopyrightText: 2026 FantasmaGlad

import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { built } from "../pages/built.testing.ts";
import { EN } from "../texts/en.ts";
import { type Chrome, chrome, type Size, type Tab } from "./chrome.testing.ts";
import { measuring } from "./measure.testing.ts";
import { type Server, serve } from "./server.testing.ts";

const TABS = 4;
const PATIENCE_MS = 120_000;
const SIZES: readonly Size[] = [
  [320, 568],
  [360, 640],
  [375, 667],
  [390, 844],
  [768, 1024],
  [1024, 768],
  [1280, 720],
  [1366, 768],
  [1440, 900],
  [1920, 1080],
];
const FONTS = ["", "DejaVu Sans"];
const PAGES = built().map(({ path, html }) => [path, html] as const);
const LONGEST = Object.values(EN.live.reading)
  .map((text) => text.replaceAll(/\{\w+\}/g, "2026-12-30 09:27 UTC"))
  .reduce((one, other) => (other.length > one.length ? other : one));

let browser: Chrome;
let server: Server;

beforeAll(async () => {
  server = await serve(new Map(PAGES));
  browser = await chrome();
}, PATIENCE_MS);

afterAll(async () => {
  server?.close();
  await browser?.close();
});

async function faultsOf(tab: Tab, path: string): Promise<string[]> {
  await tab.open(`${server.root}${path}`);
  const faults: string[] = [];
  for (const size of SIZES) {
    await tab.resize(size);
    for (const font of FONTS) {
      const found = await tab.evaluate<string[]>(measuring({ note: LONGEST, font }));
      faults.push(...found.map((fault) => `${path} at ${size.join(" x ")}: ${fault} ${font}`));
    }
  }
  return faults;
}

describe("every page", () => {
  it(
    "holds in the window, whole, with targets that a finger reaches",
    async () => {
      const paths = PAGES.map(([path]) => path);
      const faults = await Promise.all(
        Array.from({ length: TABS }, async () => {
          const tab = await browser.tab();
          const found: string[] = [];
          for (let path = paths.pop(); path !== undefined; path = paths.pop()) {
            found.push(...(await faultsOf(tab, path)));
          }
          return found;
        }),
      );
      expect(faults.flat().sort()).toEqual([]);
    },
    PATIENCE_MS,
  );
});

describe("the style", () => {
  it.each(["light", "dark"] as const)("shows OK in green and ERROR in red, %s", async (name) => {
    const tab = await browser.tab();
    await tab.scheme(name);
    await tab.open(`${server.root}/`);
    const [good, bad] = await tab.evaluate<number[][]>(`["ok", "error"].map((state) => {
      const part = document.querySelector(".parts li");
      part.className = state;
      return getComputedStyle(part.querySelector("strong")).color.match(/\\d+/g).map(Number);
    })`);
    const [red = 0, green = 0] = good ?? [];
    const [more = 0, less = 0] = bad ?? [];
    expect(green).toBeGreaterThan(red + 40);
    expect(more).toBeGreaterThan(less + 40);
  });

  it("scrolls a page that a smaller window cannot hold, and cuts nothing", async () => {
    const tab = await browser.tab();
    await tab.resize([320, 240]);
    await tab.open(`${server.root}/`);
    const main = `document.querySelector("main")`;
    expect(await tab.evaluate(`${main}.scrollHeight > ${main}.clientHeight`)).toBe(true);
    expect(await tab.evaluate(`getComputedStyle(${main}).overflowY`)).toBe("auto");
  });
});
