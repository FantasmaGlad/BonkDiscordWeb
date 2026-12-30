// SPDX-License-Identifier: MIT
// SPDX-FileCopyrightText: 2026 FantasmaGlad

import { once } from "node:events";
import { existsSync, readFileSync } from "node:fs";
import { createServer } from "node:http";
import type { AddressInfo } from "node:net";
import { extname } from "node:path";
import { stylesheet } from "../site/stylesheet.ts";

const TYPES: Record<string, string> = {
  ".css": "text/css",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon",
};

export type Server = { root: string; close: () => void };

export async function serve(pages: ReadonlyMap<string, string>): Promise<Server> {
  const style = stylesheet();
  const contentOf = (path: string): string | Buffer | undefined => {
    if (path === "/style.css") return style;
    return pages.get(path) ?? (existsSync(`public${path}`) ? readFileSync(`public${path}`) : "");
  };
  const server = createServer(({ url = "/" }, response) => {
    response.setHeader("content-type", TYPES[extname(url)] ?? "text/html");
    response.end(contentOf(url));
  });
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  const { port } = server.address() as AddressInfo;
  return { root: `http://127.0.0.1:${port}`, close: () => server.close() };
}
