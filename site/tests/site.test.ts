/** The site's rules a mistake would hide (src/site.ts, src/downloads.ts): crawlers kept off the installers but not the
 * download page, nothing in search before release, a download link for every file the release makes, and a link
 * preview on every page people share (src/share.ts). */
import { existsSync, readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { LINUX_DEB, PUBLISHED, RELEASE_FILES } from "../../app/scripts/release-files.ts";
import { renderDownloads, VERSION } from "../src/downloads.ts";
import { renderShareTags, SHARE_PICTURE } from "../src/share.ts";
import { INDEXED, robotsMeta, robotsTxt, sitemapXml } from "../src/site.ts";

it("keeps crawlers off the installers and on the download page", () => {
  expect(robotsTxt()).toContain("Disallow: /download/*.");
  expect(robotsTxt()).toContain("Allow: /download/$");
});

it("stays out of search until release: every page says noindex, and no sitemap", () => {
  if (INDEXED) return;
  expect(robotsMeta()).toContain("noindex");
  expect(sitemapXml()).toBe("");
});

it("links every file the release makes, by the name its package is given", () => {
  const html = renderDownloads();
  for (const target of PUBLISHED) expect(html).toContain(`href="/download/${RELEASE_FILES[target](VERSION)}"`);
  expect(html).toContain(`href="/download/${LINUX_DEB(VERSION)}"`);
});

it("gives every page people share a link preview: its own title and description, and the app's picture", () => {
  const page = (folder: string) => readFileSync(new URL(`../${folder}index.html`, import.meta.url), "utf8");
  for (const folder of ["", "download/", "premiere-rush-alternative/", "about/", "licenses/", "privacy/", "terms/", "feedback/"])
    expect(page(folder), folder || "home").toContain("<!--share-->");
  const tags = renderShareTags(`<title>A &amp; "B"</title><meta name="description" content="Words." /><link rel="canonical" href="https://x/y/" />`, "https://x");
  expect(tags).toContain('<meta property="og:title" content="A &amp; &quot;B&quot;" />');
  expect(tags).toContain('<meta property="og:url" content="https://x/y/" />');
  expect(tags).toContain(`<meta property="og:image" content="https://x${SHARE_PICTURE.path}" />`);
  expect(() => renderShareTags("<title>No description</title>", "https://x")).toThrow();
  expect(existsSync(new URL(`../public${SHARE_PICTURE.path}`, import.meta.url))).toBe(true);
});
