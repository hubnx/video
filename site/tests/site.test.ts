/** The site's rules a mistake would hide (src/site.ts, src/downloads.ts): crawlers kept off the installers but not the
 * download page, nothing in search before release, a download link for every file the release makes, and a link
 * preview on every page people share (src/share.ts). */
import { existsSync, readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { LINUX_DEB, PUBLISHED, RELEASE_FILES } from "../../app/scripts/release-files.ts";
import { renderDownloads, VERSION } from "../src/downloads.ts";
import { renderMoreOnAbout, renderMoreOnHome } from "../src/more-from-hub-nexus.ts";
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

// brand.md › More from Hub Nexus: the list names each live hubnx-apps app in bold; the home page and About show every
// one but this app (hubnx Video was missing from the list, and so from every sibling's site, for two weeks; found
// 2026-12-11; agent's site test does the same). brand.md lives beside this repo on the build Mac, not in a public clone.
const brandFile = new URL("../../../docs/brand.md", import.meta.url);
it.skipIf(!existsSync(brandFile))("shows every live app brand.md lists, on the home page and About", () => {
  const brand = readFileSync(brandFile, "utf8");
  const list = brand.slice(brand.indexOf("## More from Hub Nexus: the list"));
  const firstBullet = list.slice(0, list.indexOf("\n- ", list.indexOf("\n- ") + 3));
  const live = new Set([...firstBullet.matchAll(/\*\*(hubnx [A-Z][a-z]+)\*\*/g)].map((match) => match[1]!));
  live.delete("hubnx Video");
  expect(live.size, "brand.md's list read").toBeGreaterThanOrEqual(5);
  const page = (folder: string) => readFileSync(new URL(`../${folder}index.html`, import.meta.url), "utf8");
  expect(page(""), "the home page places the list").toContain("<!--moreOnHome-->");
  expect(page("about/"), "About places the list").toContain("<!--moreOnAbout-->");
  for (const name of live) {
    expect(renderMoreOnHome(), `the home page names ${name}`).toContain(`<strong>${name}</strong>`);
    expect(renderMoreOnAbout(), `About names ${name}`).toContain(`<strong>${name}</strong>`);
  }
});
