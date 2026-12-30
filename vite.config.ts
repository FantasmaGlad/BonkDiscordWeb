// SPDX-License-Identifier: MIT
// SPDX-FileCopyrightText: 2026 FantasmaGlad

import { defineConfig } from "vitest/config";

const SCRIPT = {
  input: "src/live/main.ts",
  output: { entryFileNames: "live.js", format: "iife" as const },
};

export default defineConfig(({ isSsrBuild }) => ({
  build:
    isSsrBuild === true
      ? { outDir: ".ssr", copyPublicDir: false }
      : { outDir: "dist", modulePreload: false as const, rolldownOptions: SCRIPT },
}));
