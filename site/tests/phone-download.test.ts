import { hash } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { build } from "vite";
import { afterEach, expect, it, vi } from "vitest";
import type { PhoneDownload } from "../src/phone-download.ts";
import { downloadPages, prerender } from "../vite.config.ts";

// Build just the pages involved. The full site's licenses need a packaged desktop app.
const file = new URL("../public/apple-touch-icon.png", import.meta.url);
const bytes = readFileSync(file);
const android = { bytes: bytes.length, sha256: hash("sha256", bytes) };
const size = `${(bytes.length / 1_000_000).toFixed(1)} MB`;
const testFlight = "https://testflight.apple.com/join/Release1";
const appStore = "https://apps.apple.com/app/id1";
const googlePlay = "https://play.google.com/store/apps/details?id=one";

async function pages(phone: PhoneDownload) {
  const result = await build({
    configFile: false, configLoader: "runner", logLevel: "silent",
    plugins: [prerender(phone, file)],
    build: { write: false, rolldownOptions: { input: { ...downloadPages(phone), rush: fileURLToPath(new URL("../premiere-rush-alternative/index.html", import.meta.url)) } } },
  });
  if (!("output" in result)) throw new Error("Expected a single site build");
  const files = new Map(result.output.filter((entry) => entry.type === "asset").map((entry) => [entry.fileName, entry.source]));
  return (name: string) => {
    const source = files.get(name);
    return typeof source === "string" || source === undefined ? source : Buffer.from(source);
  };
}

it("leaves no phone page, download, link or search entry before either release", async () => {
  const get = await pages({});
  expect(get("app/index.html")).toBeUndefined();
  expect(get("app/hubnx-video.apk")).toBeUndefined();
  for (const name of ["index.html", "download/index.html", "sitemap.xml", "robots.txt"]) {
    expect(get(name)).toBeDefined();
    expect(get(name)).not.toContain("/app/");
  }
  const rush = get("premiere-rush-alternative/index.html");
  expect(rush).toContain("<td>Desktop only: Mac, Windows and Linux</td>");
  expect(rush).toContain("<p>Not yet. hubnx Video is a desktop editor.</p>");
  expect(rush).not.toContain("/app/");
});

it.each([
  { phones: "iPhone and iPad", kinds: "apple", offer: { iPhone: testFlight } },
  { phones: "Android", kinds: "android", offer: { android } },
  { phones: "iPhone, iPad and Android", kinds: "apple android", offer: { iPhone: testFlight, android } },
] as const)("offers only the releases in hand for $phones", async ({ phones, kinds, offer }) => {
  const get = await pages(offer);
  const page = get("app/index.html");
  const title = `Free app to cut the pauses out of a video, for ${phones} · hubnx Video`;
  expect(page).toContain(`<title>${title}</title>`);
  expect(page).toContain(`property="og:title" content="${title}"`);
  expect(page).toContain(`Free, no account, no watermark, for ${phones}.`);
  expect(page).toContain('property="og:url" content="https://video.hubnx.com/app/"');
  expect(page).toContain('property="og:image" content="https://video.hubnx.com/screens/share-phone.jpg"');
  expect(get("index.html")).toContain('property="og:image" content="https://video.hubnx.com/screens/share.png"');
  expect(page).toContain("data-on-computer>On a computer? Open");
  expect(page).toContain('href="/download/">hubnx Video for Mac, Windows and Linux</a>');
  expect(page).toContain('href="/privacy/">privacy page</a>');
  expect(page).toContain('href="/feedback/">Send feedback</a>');
  const pictures = [...String(page).matchAll(/"\/(screens\/phone-[^"]+)"/g)].map((match) => match[1]!);
  expect(pictures).toHaveLength(2);
  for (const picture of pictures) expect(existsSync(new URL(`../public/${picture}`, import.meta.url)), picture).toBe(true);
  for (const name of ["index.html", "download/index.html"]) {
    expect(get(name)).toContain(`On your phone? <a data-phones="${kinds}" href="/app/">Get the app for ${phones}</a>: it cuts the pauses and the mistakes, and makes a video upright. Captions, the clean voice and the short that follows you are in the app for computers.</p>`);
  }
  expect(get("download/index.html")).toMatch(/Version [\d.]+ for Mac, Windows and Linux\./);
  const rush = get("premiere-rush-alternative/index.html");
  expect(rush).toContain(`<td>Mac, Windows and Linux, and a smaller app for ${phones}</td>`);
  expect(rush).toContain(`<p>Yes, a smaller one for ${phones}: `);
  expect(get("sitemap.xml")).toContain("<loc>https://video.hubnx.com/app/</loc>");
  if ("iPhone" in offer) {
    expect(page).toContain("<h2>iPhone and iPad</h2>");
    expect(page).toContain(`href="${testFlight}"`);
    expect(page).toContain("Get it for iPhone or iPad");
    expect(page).toContain("For iOS or iPadOS 26 and later.");
  } else {
    expect(page).not.toContain("TestFlight");
    expect(page).toContain("There is no app for iPhone and iPad yet.");
  }
  if ("android" in offer) {
    expect(page).toContain("data-android");
    expect(page).toContain("<h2>Android</h2>");
    expect(page).toContain('href="/app/hubnx-video.apk" download');
    expect(page).toContain(`Download for Android, ${size}`);
    expect(page).toContain("For Android 10 and later.");
    expect(get("app/hubnx-video.apk")).toEqual(bytes);
    expect(get("robots.txt")).toContain("Disallow: /app/hubnx-video.apk");
    expect(get("robots.txt")).toContain("Agentmap: https://video.hubnx.com/.well-known/ai-catalog.json");
  } else {
    expect(page).not.toContain(".apk");
    expect(get("app/hubnx-video.apk")).toBeUndefined();
    expect(page).toContain("There is no app for Android yet.");
  }
  if ("android" in offer && "iPhone" in offer) expect(page).not.toContain("There is no app");
});

it("leads to both stores once the app is there, and keeps the Android file for phones without Google Play", async () => {
  const get = await pages({ iPhone: appStore, android: { ...android, googlePlay } });
  const page = get("app/index.html");
  expect(page).toContain(`href="${appStore}"`);
  expect(page).toContain("Download on the App Store");
  expect(page).toContain("For iOS or iPadOS 26 and later.");
  expect(page).not.toContain("TestFlight");
  expect(page).toContain(`href="${googlePlay}"`);
  expect(page).toContain("Get it on Google Play");
  expect(page).toContain("For Android 10 and later.");
  expect(page).toContain(`<a href="/app/hubnx-video.apk" download>Download the file, ${size}</a>`);
  expect(get("app/hubnx-video.apk")).toEqual(bytes);
});

it("stops the build if either the size or the sum is wrong", async () => {
  await expect(pages({ android: { ...android, bytes: bytes.length + 1 } })).rejects.toThrow(/phone-download.ts/);
  await expect(pages({ android: { ...android, sha256: hash("sha256", "other") } })).rejects.toThrow(/phone-download.ts/);
});

afterEach(() => vi.unstubAllGlobals());

// Run the page script with the elements each page gives it, including the phone link only when offered.
async function visit(userAgent: string, elements: Record<string, unknown>) {
  vi.resetModules();
  vi.stubGlobal("navigator", { userAgent, maxTouchPoints: 5 });
  vi.stubGlobal("document", { addEventListener: vi.fn(), querySelector: (selector: string) => elements[selector] ?? null });
  await import("../src/page.ts");
}

it.each([
  { agent: "iPhone", kind: "apple" }, { agent: "Macintosh", kind: "apple" }, { agent: "Linux; Android", kind: "android" },
])("points the home button to the phone page on $agent only when there is an app for it", async ({ agent, kind }) => {
  const hero = { href: "/download/", textContent: "Download for free" };
  const home = { "[data-download]": hero, "[data-download-systems]": { hidden: false }, "[data-download-others]": { hidden: true } };
  const link = { href: "/app/" };
  await visit(agent, { ...home, [`[data-phones~="${kind === "apple" ? "android" : "apple"}"]`]: link });
  expect(hero.href).toBe("/download/");
  await visit(agent, { ...home, [`[data-phones~="${kind}"]`]: link });
  expect(hero).toEqual({ href: "/app/", textContent: "Get the phone app" });
  expect(home["[data-download-systems]"].hidden).toBe(true);
  expect(home["[data-download-others]"].hidden).toBe(false);
});

it("keeps the tip for computers and puts Android first only on Android", async () => {
  const tip = { remove: vi.fn() };
  const card = { parentElement: { prepend: vi.fn() } };
  const page = { "[data-on-computer]": tip, "[data-android]": card };
  await visit("Windows", page);
  expect(tip.remove).not.toHaveBeenCalled();
  await visit("iPad", page);
  expect(tip.remove).toHaveBeenCalledOnce();
  expect(card.parentElement.prepend).not.toHaveBeenCalled();
  await visit("Linux; Android", page);
  expect(tip.remove).toHaveBeenCalledTimes(2);
  expect(card.parentElement.prepend).toHaveBeenCalledWith(card);
});
