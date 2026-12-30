// SPDX-License-Identifier: MIT
// SPDX-FileCopyrightText: 2026 FantasmaGlad

import { type ChildProcess, spawn } from "node:child_process";
import { once } from "node:events";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createInterface } from "node:readline";

type Message = { id?: number; result?: never; error?: { message: string }; method?: string };
type Send = <T>(method: string, params?: object, sessionId?: string) => Promise<T>;
type Evaluated<T> = { result: { value: T }; exceptionDetails?: object };

export type Size = readonly [width: number, height: number];
export type Tab = {
  open: (address: string) => Promise<void>;
  resize: (size: Size) => Promise<void>;
  scheme: (name: "light" | "dark") => Promise<void>;
  evaluate: <T>(expression: string) => Promise<T>;
};
export type Chrome = { tab: () => Promise<Tab>; close: () => Promise<void> };

const PROGRAM = process.env.CHROME ?? "google-chrome";
const OPTIONS = [
  "--headless=new",
  "--remote-debugging-port=0",
  "--no-first-run",
  "--no-sandbox",
  "--hide-scrollbars",
];

async function addressOf(browser: ChildProcess): Promise<string> {
  if (browser.stderr === null) throw new Error(`${PROGRAM} has no output`);
  for await (const line of createInterface({ input: browser.stderr })) {
    const [, address] = /^DevTools listening on (ws:.*)$/.exec(line) ?? [];
    if (address !== undefined) return address;
  }
  throw new Error(`${PROGRAM} does not start`);
}

function channel(socket: WebSocket): Send {
  const waiting = new Map<number, (message: Message) => void>();
  let last = 0;
  socket.addEventListener("message", ({ data }) => {
    const message: Message = JSON.parse(data);
    waiting.get(message.id ?? 0)?.(message);
    waiting.delete(message.id ?? 0);
  });
  return (method, params = {}, sessionId) =>
    new Promise((resolve, reject) => {
      last += 1;
      waiting.set(last, ({ result, error }) =>
        error === undefined
          ? resolve(result as never)
          : reject(new Error(`${method}: ${error.message}`)),
      );
      socket.send(JSON.stringify({ id: last, method, params, sessionId }));
    });
}

async function tabOf(send: Send): Promise<Tab> {
  const { targetId } = await send<{ targetId: string }>("Target.createTarget", {
    url: "about:blank",
  });
  const { sessionId } = await send<{ sessionId: string }>("Target.attachToTarget", {
    targetId,
    flatten: true,
  });
  const evaluate = async <T>(expression: string): Promise<T> => {
    const { result, exceptionDetails } = await send<Evaluated<T>>(
      "Runtime.evaluate",
      { expression, awaitPromise: true, returnByValue: true },
      sessionId,
    );
    if (exceptionDetails !== undefined) throw new Error(JSON.stringify(exceptionDetails));
    return result.value;
  };
  const resize = async ([width, height]: Size): Promise<void> => {
    const metrics = { width, height, deviceScaleFactor: 1, mobile: false };
    await send("Emulation.setDeviceMetricsOverride", metrics, sessionId);
  };
  const scheme = async (name: string): Promise<void> => {
    const features = [{ name: "prefers-color-scheme", value: name }];
    await send("Emulation.setEmulatedMedia", { features }, sessionId);
  };
  const open = async (address: string): Promise<void> => {
    await send("Page.navigate", { url: address }, sessionId);
    const loaded = `location.href === ${JSON.stringify(address)} && document.readyState === "complete"`;
    while (!(await evaluate<boolean>(loaded))) await new Promise((next) => setTimeout(next, 5));
  };
  return { open, resize, scheme, evaluate };
}

export async function chrome(): Promise<Chrome> {
  const profile = mkdtempSync(join(tmpdir(), "layout-"));
  const browser = spawn(PROGRAM, [...OPTIONS, `--user-data-dir=${profile}`], {
    stdio: ["ignore", "ignore", "pipe"],
  });
  const ended = once(browser, "close");
  const failed = once(browser, "error").then(([error]) => Promise.reject(error));
  const socket = new WebSocket(await Promise.race([addressOf(browser), failed]));
  await once(socket, "open");
  const send = channel(socket);
  return {
    tab: () => tabOf(send),
    close: async () => {
      await send("Browser.close");
      await ended;
      rmSync(profile, { recursive: true, force: true });
    },
  };
}
