/** The site's rules a mistake would hide (src/site.ts, src/downloads.ts): crawlers kept off the installers but not the
 * download page, nothing in search before release, a download link for every file the release makes, and a link
 * preview on every page people share (src/share.ts). */
import { existsSync, readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { LINUX_DEB, PUBLISHED, RELEASE_FILES } from "../../app/scripts/release-files.ts";
import { renderDownloads, VERSION } from "../src/downloads.ts";
import { moreFromHubNexus, otherApps } from "@hubnx/web-parts/more-from-hub-nexus";
import { PHONE_PICTURE, renderShareTags, SHARE_PICTURE } from "../src/share.ts";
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
  for (const folder of ["", "download/", "app/", "premiere-rush-alternative/", "about/", "licenses/", "privacy/", "terms/", "feedback/"])
    expect(page(folder), folder || "home").toContain("<!--share-->");
  const tags = renderShareTags(`<title>A &amp; "B"</title><meta name="description" content="Words." /><link rel="canonical" href="https://x/y/" />`, "https://x");
  expect(tags).toContain('<meta property="og:title" content="A &amp; &quot;B&quot;" />');
  expect(tags).toContain('<meta property="og:url" content="https://x/y/" />');
  expect(tags).toContain(`<meta property="og:image" content="https://x${SHARE_PICTURE.path}" />`);
  expect(() => renderShareTags("<title>No description</title>", "https://x")).toThrow();
  for (const { path } of [SHARE_PICTURE, PHONE_PICTURE]) expect(existsSync(new URL(`../public${path}`, import.meta.url)), path).toBe(true);
});

// More from Hub Nexus: every other live app, from web-parts' one list, on the home page and About. A hand-kept copy
// here drifted twice (hubnx Video missing from every sibling's site for two weeks, found 2026-12-11; hubnx Meet missing
// from this one and three lines out of date, 2026-12-16), so the site keeps none: it only places the shared cards.
it("shows every other Hub Nexus app on the home page and About", () => {
  const page = (folder: string) => readFileSync(new URL(`../${folder}index.html`, import.meta.url), "utf8");
  expect(page(""), "the home page places the list").toContain("<!--moreFromHubNexus-->");
  expect(page("about/"), "About places the list").toContain("<!--moreFromHubNexus-->");
  const cards = moreFromHubNexus({ self: "video" });
  for (const app of otherApps("video")) expect(cards, `the list names ${app.name}`).toContain(`<strong>${app.name}</strong>`);
  expect(cards, "the list leaves this app out").not.toContain("<strong>hubnx Video</strong>");
});
