// The phone version's page, which the phone's shell carries as it is: `vite build --configLoader runner -c
// phone/vite.config.ts` leaves it in dist/phone. Its packages are listed for its own licenses, apart from the desktop's.
import { fileURLToPath } from "node:url";
import { noticesCollector } from "@hubnx/web-parts/electron-notices";
import { defineConfig } from "vite";

const folder = (path: string) => fileURLToPath(new URL(path, import.meta.url));

export default defineConfig({
  root: folder("."),
  base: "./",
  plugins: [noticesCollector({ build: "phone", folder: folder("../dist/notices-phone") })],
  build: { outDir: folder("../dist/phone"), emptyOutDir: true },
});
