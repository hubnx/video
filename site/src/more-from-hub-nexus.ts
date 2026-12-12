/** The other Hub Nexus apps, for the home page and the About page alike: every app that is live and public, from the
 * one list (../../../docs/brand.md › More from Hub Nexus: the list), each by its hubnx name. Every sibling is linked
 * from the home page too, so each site helps search engines find the others (Apps HQ, 2026-12-11). */
interface OtherApp {
  name: string;
  url: string;
  blurb: string; // after the name, with its own punctuation
}

const OTHER_APPS: OtherApp[] = [
  { name: "hubnx Music", url: "https://music.hubnx.com",
    blurb: ": make full songs with vocals on your own computer, free, for Mac, Windows and Linux." },
  { name: "hubnx Write", url: "https://www.hubnx.com/apps/write",
    blurb: ": a free Markdown editor for your computer, for Mac, Windows and Linux." },
  { name: "hubnx Agent", url: "https://agent.hubnx.com",
    blurb: ": a free, open-source AI agent for your computer that asks before it acts and shows what it did, for Mac, Windows and Linux." },
  { name: "hubnx Typing", url: "https://typing.hubnx.com",
    blurb: ": free touch-typing practice that names the finger for every key." },
  { name: "hubnx Globe", url: "https://globe.hubnx.com",
    blurb: ": a free 3D world map with MGRS and UTM grids, from space to any street." },
  { name: "hubnx Desk", url: "https://desk.hubnx.com",
    blurb: ", for agencies: an AI front desk that agencies set up for the local businesses they serve." },
];

const link = (app: OtherApp) => `<a href="${app.url}"><strong>${app.name}</strong></a>`;

export function renderMoreOnHome(): string {
  return OTHER_APPS.map((app) => `<p>${link(app)}${app.blurb}</p>`).join("\n        ");
}

export function renderMoreOnAbout(): string {
  return OTHER_APPS.map((app) => `<li>${link(app)}${app.blurb}</li>`).join("\n          ");
}
