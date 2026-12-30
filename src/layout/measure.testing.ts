// SPDX-License-Identifier: MIT
// SPDX-FileCopyrightText: 2026 FantasmaGlad

const LEAST_TARGET = 24;

export type Conditions = { note: string; font: string };

function scrolling(main: HTMLElement): string[] {
  return [document.documentElement, document.body, main].flatMap((box) => {
    const down = box.scrollHeight - box.clientHeight;
    const across = box.scrollWidth - box.clientWidth;
    return down > 0 || across > 0 ? [`${box.localName} scrolls, ${across} x ${down}`] : [];
  });
}

function cuts(box: HTMLElement, rects: DOMRect[]): boolean {
  const { overflowX, overflowY } = getComputedStyle(box);
  if (overflowX === "visible" && overflowY === "visible") return false;
  if (overflowX !== "hidden" && overflowY !== "hidden" && box.tabIndex >= 0) return false;
  const { top, right, bottom, left } = box.getBoundingClientRect();
  return rects.some(
    (rect) =>
      rect.right > right + 1 ||
      rect.left < left - 1 ||
      rect.bottom > bottom + 1 ||
      rect.top < top - 1,
  );
}

function isWhole(text: Text, main: HTMLElement): boolean {
  const range = document.createRange();
  range.selectNodeContents(text);
  const rects = [...range.getClientRects()];
  let box = text.parentElement;
  while (box !== null && box !== main && !cuts(box, rects)) box = box.parentElement;
  return rects.length > 0 && box === main;
}

function cut(main: HTMLElement): string[] {
  const aside = "svg, .hidden, details:not([open]) > :not(summary)";
  const faults: string[] = [];
  const texts = document.createTreeWalker(main, NodeFilter.SHOW_TEXT);
  while (texts.nextNode()) {
    const text = texts.currentNode as Text;
    if (text.data.trim() === "" || text.parentElement?.closest(aside)) continue;
    if (!isWhole(text, main)) faults.push(`cut: ${text.data.slice(0, 40)}`);
  }
  return faults;
}

function small(least: number): string[] {
  return [...document.querySelectorAll("footer a, header a")].flatMap((link) => {
    const { width, height } = link.getBoundingClientRect();
    if (width === 0 || (width >= least && height >= least)) return [];
    return [`${link.textContent} is ${width.toFixed(1)} x ${height.toFixed(1)}`];
  });
}

function measure({ note, font }: Conditions, least: number): string[] {
  const main = document.querySelector("main") as HTMLElement;
  document.body.style.fontFamily = font;
  const said = main.querySelector('[role="status"]');
  if (said !== null) said.textContent = note;
  const folded = [...document.querySelectorAll("details")];
  const shown = folded.length === 0 ? [undefined] : folded;
  const read = shown.flatMap((part) => {
    if (part !== undefined) part.open = true;
    return [...scrolling(main), ...cut(main)];
  });
  if (folded[0] !== undefined) folded[0].open = true;
  return [...new Set([...read, ...small(least)])];
}

export const measuring = (conditions: Conditions): string =>
  `(() => {
    ${[scrolling, cuts, isWhole, cut, small, measure].join("\n")}
    return measure(${JSON.stringify(conditions)}, ${LEAST_TARGET});
  })()`;
