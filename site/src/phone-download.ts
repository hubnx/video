/** What /app/ hands out. Only the site build reads this, never the phone app. */
import { hash } from "node:crypto";
import { readFileSync } from "node:fs";

export interface PhoneDownload {
  /** TestFlight's public link, until the App Store has the app's own page. */
  iPhone?: `https://testflight.apple.com/join/${string}` | `https://apps.apple.com/app/${string}`;
  /** The universal APK as signed by Google, and the app's page on Google Play once there is one. */
  android?: { bytes: number; sha256: string; googlePlay?: `https://play.google.com/store/apps/details?id=${string}` };
}

export const phoneDownload: PhoneDownload = {
  iPhone: "https://testflight.apple.com/join/grX4xhuK",
  android: {
    bytes: 3_239_450,
    sha256: "cf0211c1cd2ed5edee2b6a81d83acb03f876643ae1d63ab5a3706ed42e8ecdb3",
    googlePlay: "https://play.google.com/store/apps/details?id=com.hubnx.video",
  },
};

/** For `pnpm dev`: the longest words either card can have. */
export const examplePhoneDownload: PhoneDownload = {
  iPhone: "https://testflight.apple.com/join/example",
  android: { bytes: 5_000_000, sha256: "", googlePlay: "https://play.google.com/store/apps/details?id=example" },
};

// Keep one address across releases so an older page still finds the file.
const APK = "hubnx-video.apk";
export const ANDROID_PATH = `/app/${APK}`;
const ANDROID_FILE = new URL(`../../local/phone/download/${APK}`, import.meta.url);

export function androidFile(android: NonNullable<PhoneDownload["android"]>, from = ANDROID_FILE) {
  const file = readFileSync(from);
  const sum = hash("sha256", file);
  if (file.length !== android.bytes || sum !== android.sha256)
    throw new Error(`${from.pathname} isn't the file src/phone-download.ts names. It has ${file.length} bytes, sum ${sum}`);
  return file;
}

/** An empty name also leaves the page and all ways there out of the build. */
export function phoneNames({ iPhone, android }: PhoneDownload): string {
  if (iPhone) return android ? "iPhone, iPad and Android" : "iPhone and iPad";
  return android ? "Android" : "";
}

/** On a phone it names, `src/page.ts` gives the home page's main button this link. */
export function renderPhoneLine(phone: PhoneDownload): string {
  const names = phoneNames(phone);
  const kinds = [phone.iPhone && "apple", phone.android && "android"].filter(Boolean).join(" ");
  return names ? `<p class="note">On your phone? <a data-phones="${kinds}" href="/app/">Get the app for ${names}</a>: it cuts the pauses and the mistakes, and makes a video upright. Captions, the clean voice and the short that follows you are in the app for computers.</p>` : "";
}

/** The page for Premiere Rush's users: the row and the question on phones. */
export function renderPhoneRow(phone: PhoneDownload): string {
  const names = phoneNames(phone);
  return names ? `Mac, Windows and Linux, and a smaller app for ${names}` : "Desktop only: Mac, Windows and Linux";
}

export function renderPhoneAnswer(phone: PhoneDownload): string {
  const names = phoneNames(phone);
  return names
    ? `Yes, a smaller one for ${names}: it cuts the pauses and the mistakes out of a video and makes it upright. Captions, the clean voice and the short that follows you are in the app for computers. <a href="/app/">Get the phone app</a>.`
    : "Not yet. %APP_NAME% is a desktop editor.";
}

export function renderPhoneDownloads({ iPhone, android }: PhoneDownload): string {
  const cards = [];
  if (iPhone) {
    const [button, how] = iPhone.startsWith("https://apps.apple.com/")
      ? ["Download on the App Store", ""]
      : ["Get it for iPhone or iPad", "It comes through TestFlight, Apple's own app for trying new apps. The first time, install TestFlight from the App Store, then come back here and press the button again. "];
    cards.push(`<section class="card download">
            <h2>iPhone and iPad</h2>
            <a class="button" href="${iPhone}">${button}</a>
            <p>${how}For iOS or iPadOS 26 and later.</p>
          </section>`);
  }
  if (android) {
    const size = `${(android.bytes / 1_000_000).toFixed(1)} MB`;
    const install = "Your phone asks once whether your browser may install apps: allow it, then press <em>Install</em>.";
    const newer = "doesn't update by itself: for a newer version, open this page in your browser again.";
    const offer = android.googlePlay
      ? `<a class="button" href="${android.googlePlay}">Get it on Google Play</a>
            <p>For Android 10 and later. No Google Play on your phone? <a href="${ANDROID_PATH}" download>Download the file, ${size}</a>, and open it when it has arrived. ${install} The file ${newer}</p>`
      : `<a class="button" href="${ANDROID_PATH}" download>Download for Android, ${size}</a>
            <p>Open the file when it has arrived. ${install} For Android 10 and later. It ${newer}</p>`;
    cards.push(`<section class="card download" data-android>
            <h2>Android</h2>
            ${offer}
          </section>`);
  }
  return `<div class="cards downloads">
          ${cards.join("\n          ")}
        </div>${iPhone && android ? "" : `
        <p class="note">There is no app for ${iPhone ? "Android" : "iPhone and iPad"} yet.</p>`}`;
}
