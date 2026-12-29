/** The privacy page says everything a report carries, from the website and from the app on a computer, each place it is
 * kept, and what the app for phones and tablets says of itself. The reports are the ones the two really make, whole: a
 * field added to either has no words here, and fails. */
import { readFileSync } from "node:fs";
import { feedbackBody, type FeedbackDraft } from "@hubnx/web-parts/feedback-report";
import { expect, it } from "vitest";
import { checkInBody, reportBody, reportDetails } from "../../app/electron/feedback.ts";
import { APP_NAME } from "../../app/src/shared/app-api.ts";
import { FEEDBACK } from "../src/feedback.ts";

const words = (html: string) => html.replace(/<!--[^]*?-->|<[^>]+>/g, "").replaceAll("%APP_NAME%", APP_NAME).replace(/\s+/g, " ");
const html = readFileSync(new URL("../privacy/index.html", import.meta.url), "utf8");
const page = words(html);
const part = (from: string, to: string) => {
  for (const mark of [from, to]) expect(page.split(mark).length, `"${mark}" stands on the page once`).toBe(2);
  return page.slice(page.indexOf(from), page.indexOf(to));
};
const both = () => part("A report you send from the app", "From the website it also carries");
const website = () => both() + part("From the website it also carries", "From the app it also carries");
const computer = () => both() + part("From the app it also carries", "Hub Nexus keeps each report");

/** Every name in a report, however deep: "app", "app.version" … */
const names = (value: unknown, within = ""): string[] => value && typeof value === "object"
  ? Object.entries(value).flatMap(([name, inner]) => [`${within}${name}`, ...names(inner, `${within}${name}.`)]) : [];
const expectSaid = (body: Record<string, unknown>, said: Record<string, string>, text: string) => {
  for (const name of names(body)) expect(text, `${name} has no words on the page`).toContain(said[name] ?? `(nothing about ${name})`);
};

const COMMON = {
  source: "A report you send from the app on a computer, or with Feedback on this website",
  app: "A report you send", "app.name": "A report you send",
  kind: "whether it is a problem or an idea",
  message: "what you write",
  email: "your email address if you give one",
};

it("names everything a report from the website carries", () => {
  // Required: a field added to the form's report, even one it may leave out, has to be given here, and then said.
  const draft: Required<Omit<FeedbackDraft, "context">> & { context: Required<FeedbackDraft["context"]> } = {
    kind: "problem", message: "The button does nothing.", email: "ada@example.com", about: "Download", url: "https://video.hubnx.com/download/", viewport: { width: 1280, height: 800 },
    picture: "data:image/png;base64,AAAA", context: { locale: "en", theme: "dark", dpr: 2, browser: "Chrome" },
  };
  const address = "the page's title, address and language", device = "what kind of device you use, and the names and versions of its system and browser";
  const said = { ...COMMON, subject: address, url: address, viewport: "the size of its window", screenshot: "It can also carry a picture of the page as you saw it",
    context: address, "context.locale": address, "context.theme": "light or dark mode", "context.dpr": "your screen's pixel density", "context.browser": device };
  expectSaid(feedbackBody(FEEDBACK, draft), said, website());
  expectSaid(feedbackBody(FEEDBACK, { ...draft, kind: "idea", email: "", picture: undefined }), said, website());
});

it("names everything a report from the app on a computer carries", () => {
  const system = { version: "1.2.3", platform: "darwin", systemVersion: "15.1", arch: "arm64" } as const;
  const draft = { kind: "problem", message: "It stopped halfway.", email: "ada@example.com", withLog: true, failure: "export_failed", theme: "dark", locale: "en" } as const;
  const details = reportDetails(system, draft.failure, "a line of the log");
  // Line by line: one more in the report needs words on the page, and a line here.
  expect(details.split("\n")).toEqual([`${APP_NAME} 1.2.3 · macOS 15.1 · arm64`, "What didn't work: export_failed", "", "The end of the app's log:", "a line of the log"]);
  const own = "your language, light or dark mode", name = "your system's name and version";
  const said = { ...COMMON, "app.version": "the app's version", "app.os": name, "app.osVersion": name, "app.arch": "the kind of chip in your computer",
    subject: "what you write", context: own, "context.locale": own, "context.theme": own, log: "The end of the app's log goes along only if you tick it" };
  for (const kind of ["problem", "idea"] as const) expectSaid(reportBody({ ...draft, kind }, system, details), said, computer());
  expect(reportDetails(system, null, null)).toBe(`${APP_NAME} 1.2.3 · macOS 15.1 · arm64`);
  expectSaid(reportBody({ ...draft, email: "", failure: null, withLog: false }, system, reportDetails(system, null, null)), said, computer());
  expect(computer()).toContain("what didn't work, if the app had just told you of a problem");
});

it("names everything the check-in carries", () => {
  const checkIn = part("The one check-in, if you agree", "Feedback you send");
  const system = "the app's version and your system";
  const said = { kind: "it sends three numbers, once", app: "the app on a computer", version: system, os: system, counts: "it sends three numbers, once", "counts.videosExported": "how many videos you exported",
    "counts.minutesToFirstExport": "how many minutes it took to your first export", "counts.setupFailures": "how many times setting up failed" };
  expectSaid(checkInBody({ videosExported: 3, minutesToFirstExport: 12, setupFailures: 0 }, { version: "1.2.3", platform: "win32", systemVersion: "11", arch: "x64" }), said, checkIn);
});

it("names each place a report is kept, and for how long", () => {
  for (const place of ["Hub Nexus keeps each report for 90 days", "the email stays in our mailbox", "its servers' logs keep it for 30 days", "a copy without your email address, the picture or the app's log also goes to a private list on GitHub", "deleted after the same 90 days"])
    expect(page).toContain(place);
});

// Google Play's form asks for the address where a person has their data deleted, and its reviewers open it.
it("keeps the address of how to have a report deleted, and links to it", () => {
  expect(html).toContain('<h2 id="delete-a-report">Delete a report</h2>');
  expect(html).toContain('<a href="#delete-a-report">');
});

it("says of the app for phones and tablets what the app says of itself, every paragraph", () => {
  const own = readFileSync(new URL("../../app/phone/privacy/index.html", import.meta.url), "utf8");
  const paragraphs = [...own.matchAll(/<(p|li|h2)\b[^>]*>([^]*?)<\/\1>/g)].map((found) => words(found[2]!));
  expect(paragraphs.length).toBeGreaterThan(4);
  for (const paragraph of paragraphs) expect(page).toContain(paragraph);
});
