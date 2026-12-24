import { element, required } from "../src/dom.ts";
import { hasChanges, type PhoneEdit } from "./edit.ts";
import { editor } from "./editor.ts";
import { FilmRefused, openFilm } from "./film.ts";
import { keptFilm } from "./kept-film.ts";
import { button, sheet } from "./sheet.ts";
import { onOpened } from "./shell.ts";
import { VERSION } from "./version.ts";
import { words } from "./words.ts";

const root = required<HTMLElement>("#app");
let current: ReturnType<typeof editor> | undefined;
let request = 0, latestIncoming = 0;
const chooser = element("input", { type: "file", accept: "video/*", hidden: true });
document.body.append(chooser);
chooser.onchange = () => {
  const file = chooser.files?.[0];
  chooser.value = "";
  if (file) void open(file);
};

function another(proceed: () => void, kept?: PhoneEdit) {
  if (!(current?.dirty ?? hasChanges(kept))) return proceed();
  const text = words.another;
  const { dialog, body, close } = sheet("another", text.question);
  body.append(element("p", {}, text.what), button(text.no, close, "primary"), button(text.yes, () => { close(); proceed(); }));
  dialog.showModal();
}

function menu() {
  const text = words.menu;
  const { dialog, body, close } = sheet("menu", text.open);
  body.append(button(text.another, () => { close(); another(() => chooser.click()); }),
    element("a", { href: "mailto:video@hubnx.com?subject=" + encodeURIComponent(words.app + " " + VERSION) }, text.feedback),
    element("small", {}, text.version(VERSION)), button(text.close, close));
  dialog.showModal();
}

async function start(message?: string) {
  const id = ++request;
  const text = words.start;
  const choose = button(text.choose, () => another(() => chooser.click(), kept?.edit), "primary");
  choose.disabled = true;
  const page = element("section", { className: "start" }, element("strong", {}, words.app),
    element("h1", {}, text.heading), element("p", {}, text.what),
    message && element("p", { role: "alert" }, message), choose, element("small", {}, text.promise),
    // Here alone, where leaving the page loses nothing.
    element("nav", {}, element("a", { href: "./privacy/index.html" }, text.privacy), element("a", { href: "./licenses/index.html" }, text.licenses)));
  root.replaceChildren(page);
  const kept = await keptFilm().catch(() => { console.error("phone-resume"); return null; });
  if (request !== id) return;
  choose.disabled = false;
  if (!kept) return;
  choose.className = "";
  choose.before(button(text.carryOn, () => open(kept.file, kept.edit), "primary"));
}

async function open(file: File, resume?: PhoneEdit) {
  const id = ++request;
  current?.close();
  current = undefined;
  root.replaceChildren(element("p", { role: "status" }, words.opening));
  try {
    const film = await openFilm(file);
    if (id === request) current = editor(root, film, resume, menu);
  } catch (error) {
    if (id !== request) return;
    if (!(error instanceof FilmRefused)) console.error("phone-open");
    void start(words.refused[error instanceof FilmRefused ? error.refusal : "cannotPlay"]);
  }
}

void start();
void onOpened(async incoming => {
  // Only accepting the file should supersede a start or open already in progress.
  const arrival = ++latestIncoming, id = request;
  const stale = () => arrival !== latestIncoming || request !== id;
  const file = await incoming.catch(() => null);
  if (stale()) return;
  let kept: PhoneEdit | undefined;
  if (file && !current) {
    try { kept = (await keptFilm())?.edit; }
    catch { console.error("phone-resume"); return; }
    if (stale()) return;
  }
  current?.interrupt();
  // Don't replace a film during a save, even when another app sent the file.
  let dialog: HTMLDialogElement | null;
  while ((dialog = document.querySelector("dialog[open]"))) {
    await new Promise(resolve => dialog!.addEventListener("close", resolve, { once: true }));
    if (stale()) return;
  }
  if (file) another(() => { if (!stale()) void open(file); }, kept);
  else if (!current) void start(words.refused.cannotPlay);
  else console.error("phone-incoming");
}).catch(() => console.error("phone-on-opened"));
