// SPDX-License-Identifier: MIT
// SPDX-FileCopyrightText: 2026 FantasmaGlad

import { readdirSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { EN } from "../texts/en.ts";
import { LANGUAGES } from "../texts/languages.ts";
import { announced, fileOf, numbered } from "./address.ts";
import { robots, sitemap } from "./crawlers.ts";
import { fill } from "./fill.ts";
import { marked } from "./marked.ts";
import { day, minuteOf, stamp } from "./moment.ts";
import { grouped, hundredths, percent } from "./number.ts";
import { pager, summaryOf, titleOf, turns } from "./pager.ts";
import { stylesheet } from "./stylesheet.ts";

const TEXT = EN.live.pager;

describe("a text", () => {
  it("shows a command as code, and a link only where the site gives its address", () => {
    const code = (text: string) => ({ tag: "code", attributes: {}, children: [text] });
    expect(marked("run `a <b>` now")).toEqual(["run ", code("a <b>"), " now"]);
    expect(marked("one ` alone")).toEqual(["one ` alone"]);
    expect(marked("see [here](place).")).toEqual(["see [here](place)."]);
    const link = { tag: "a", attributes: { href: "/x" }, children: ["here"] };
    expect(marked("see [here](place), `x`", { place: "/x" })).toEqual([
      "see ",
      link,
      ", ",
      code("x"),
    ]);
    for (const name of ["constructor", "toString", "__proto__"]) {
      expect(marked(`[here](${name})`, { place: "/x" }), name).toEqual([`[here](${name})`]);
    }
    expect(marked("[here](place) or [here](place)", { place: "/x" })).toEqual([link, " or ", link]);
  });

  it("names the value that is absent", () => {
    expect(fill("{a} and {b}", { a: "{b}", b: 2 })).toBe("{b} and 2");
    expect(() => fill("{a}", {})).toThrow("{a}");
  });
});

it("writes moments in UTC", () => {
  expect(stamp(1_798_370_233)).toBe("2026-12-27 11:17 UTC");
  expect(day(0)).toBe("1970-01-01");
  expect(minuteOf("1970-01-01T01:00:59Z")).toBe(60);
});

it("writes numbers for a language", () => {
  expect([0, 999, 1000, 1_234_567].map((value) => grouped(value, "en"))).toEqual([
    "0",
    "999",
    "1,000",
    "1,234,567",
  ]);
  expect(hundredths(10_000, "en")).toBe("100.00");
  expect(hundredths(9_905, "fr")).toBe("99,05");
  expect(percent(1, 23)).toBe("4.34%");
});

describe("a long list", () => {
  const items = [0, 1, 2, 3, 4, 5, 6];

  it("shows each item once", () => {
    expect(turns(items, 3).flatMap(({ items }) => items)).toEqual(items);
    expect(turns([], 3)).toEqual([{ number: 1, pages: 1, items: [] }]);
  });

  it("numbers its pages, and leads from one to the next", () => {
    const [first, second, last] = turns(items, 3);
    if (!first || !second || !last) throw new Error("three pages are expected");
    expect(numbered("/x/", 1)).toBe("/x/");
    expect(numbered("/x/", 2)).toBe("/x/page/2/");
    expect(titleOf("X", last, TEXT)).toBe("X, page 3");
    expect(summaryOf("All.", last, TEXT)).toBe("All. Page 3 of 3.");
    const drawn = JSON.stringify(pager(second, (number) => numbered("/x/", number), TEXT));
    expect(drawn).toContain('{"rel":"prev","href":"/x/"}');
    expect(drawn).toContain('{"rel":"next","href":"/x/page/3/"}');
    expect(pager(turns([1], 3)[0] ?? first, String, TEXT)).toEqual([]);
  });
});

it("gives each address its file", () => {
  expect(["/", "/errors/E1003/", "/404.html"].map(fileOf)).toEqual([
    "index.html",
    "errors/E1003/index.html",
    "404.html",
  ]);
  expect(announced(12, 1)).toBe("/catalog/?at=12");
  expect(announced(12, 2)).toBe("/catalog/?at=12&page=2");
});

it("opens the site to crawlers", () => {
  const rules = "User-agent: *\nAllow: /\n\nSitemap: https://example.org/sitemap.xml\n";
  expect(robots("https://example.org")).toBe(rules);
});

it("escapes an address in the map for crawlers", () => {
  const [language] = LANGUAGES;
  const page = { path: "/", title: "X", summary: "X", body: null, listed: true };
  const map = sitemap("https://example.org", [{ page, language, path: `/a&b<c>"d"'e'/` }]);
  expect(map).toContain(
    "<loc>https://example.org/a&amp;b&lt;c&gt;&quot;d&quot;&apos;e&apos;/</loc>",
  );
});

it("serves every style sheet of the site", () => {
  const sheets = readdirSync("src/site/style");
  expect(sheets).toContain("small.css");
  for (const sheet of sheets) {
    expect(stylesheet(), sheet).toContain(readFileSync(`src/site/style/${sheet}`, "utf8"));
  }
});
