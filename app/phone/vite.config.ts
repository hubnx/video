// The phone version's pages, which the phone's shell carries as they are: `pnpm build:phone` leaves them in dist/phone. What they
// and the shell are built on is listed on the page of licenses beside them, apart from the desktop's.
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { licensesPage } from "@hubnx/web-parts/licenses";
import { defineConfig } from "vite";

const at = (path: string) => fileURLToPath(new URL(path, import.meta.url));
const source = "https://github.com/hubnx/video";

export default defineConfig({
  root: at("."),
  base: "./",
  plugins: [licensesPage({
    siteUrl: "https://video.hubnx.com",
    first: [{ name: "hubnx Video", license: "AGPL-3.0-only", source,
      text: `hubnx Video's source code is free software, under the GNU Affero General Public License, version 3: you can use it, change it and pass it on under that license. It is at ${source}.\n\n${readFileSync(at("../../LICENSE"), "utf8").trim()}` }],
    decisions: { mediabunny: "MPL-2.0, which applies file by file: its files ship unchanged inside the page's bundle" },
  })],
  build: { outDir: at("../dist/phone"), emptyOutDir: true,
    rolldownOptions: { input: { index: at("./index.html"), privacy: at("./privacy/index.html"), licenses: at("./licenses/index.html") } } },
});
