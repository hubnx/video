/** The tests' own config: vite.config.ts imports @hubnx/web-parts, TypeScript in node_modules, which Node won't load
 * outside Vite's runner, and the tests need none of the build. */
import { defineConfig } from "vitest/config";

// Several tests build pages with Vite, one of them twice: that one took 36 seconds on a busy computer (2026-12-31).
export default defineConfig({ test: { include: ["tests/**/*.test.ts"], setupFiles: ["tests/helpers/orphan-watchdog.ts"], testTimeout: 90_000, hookTimeout: 20_000, maxWorkers: 6 } });
