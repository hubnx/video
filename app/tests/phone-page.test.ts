import { mkdtempSync, readdirSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "vite";
import { expect, it } from "vitest";

it("builds the phone's page without a cipher of its own, as the stores are told", async () => {
  const outDir = mkdtempSync(path.join(tmpdir(), "phone-page-"));
  try {
    await build({
      configFile: fileURLToPath(new URL("../phone/vite.config.ts", import.meta.url)), configLoader: "runner", logLevel: "silent",
      build: { outDir, emptyOutDir: true },
    });
    const code = readdirSync(outDir, { recursive: true, encoding: "utf8" }).filter((name) => name.endsWith(".js"))
      .map((name) => readFileSync(path.join(outDir, name), "utf8")).join("\n");
    // The stand-in is there, so the library's file isn't. Any AES has a table of bytes: made from 0x11B, or written out.
    expect(code).toContain("FILM_LOCKED");
    expect(code).not.toMatch(/\b(?:283|0x11b)\b|\b(?:99,\s*124,\s*119,\s*123|0x63,\s*0x7c,\s*0x77,\s*0x7b)\b/i);
  } finally {
    rmSync(outDir, { recursive: true, force: true });
  }
}, 60_000);
