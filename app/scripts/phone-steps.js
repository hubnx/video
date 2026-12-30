// The phone version used as a person would, a step at a time, each named as its picture. check-phone.ts runs them in a browser,
// and writes them, with the app's words and two small films in front, for the shell's check on real phones' systems.
// The wide film: 10 s, a colour a second, a white bar down its middle, a tone that rests from 3 to 5 s. The upright one: 4 s,
// stored on its side and turned by the file's own mark, as phones film; seen upright, its top left corner is white.
(() => {
  const { phoneWords: words, phoneFilms: films, Capacitor: shell } = window;
  // On an iPhone a finished save opens the phone's own share sheet, which nothing here can close. So until the last step the
  // sheet's answer is that of a person who saved the film, and all before it is the phone's own.
  const iPhone = shell?.getPlatform() === "ios", ask = shell?.nativePromise;
  if (iPhone) shell.nativePromise = (part, does, what) => part === "Sharing" && does === "save" ? Promise.resolve({ saved: true }) : ask(part, does, what);
  // The phone's own list of places to choose a film from would stay open as well, and no share sheet opens over it.
  if (iPhone) addEventListener("click", (event) => { if (event.target.matches?.("input[type=file]")) event.preventDefault(); }, true);
  const rest = (milliseconds) => new Promise((done) => setTimeout(done, milliseconds));
  const until = async (what, look, seconds = 30) => {
    for (const end = performance.now() + seconds * 1000; performance.now() < end; await rest(50)) {
      const found = await look();
      if (found) return found;
    }
    throw new Error(`never came: ${what}`);
  };
  const near = (what, is, wanted, off) => {
    if (!(Math.abs(is - wanted) <= off)) throw new Error(`${what}: ${is}, not ${wanted}`);
  };

  const shown = (element) => element.getClientRects().length > 0 && element.checkVisibility({ visibilityProperty: true });
  const nameOf = (element) => (element.getAttribute("aria-label") ?? element.textContent).replace(/\s+/g, " ").trim();
  const front = () => [...document.querySelectorAll("dialog[open]")].at(-1) ?? document;
  const named = (name, begins = false) => [...front().querySelectorAll("button, label")].find((each) =>
    shown(each) && (begins ? nameOf(each).startsWith(name) : nameOf(each) === name));
  const press = async (name, begins) => {
    const found = await until(`the button "${name}"`, () => named(name, begins));
    if (found.disabled) throw new Error(`"${name}" is off`);
    found.click();
    await rest(150);
  };
  const says = (what) => until(`the words ${what}`, () => shown(document.body) && what.test(document.body.innerText));

  /** The time said on the screen: where the line stands and the whole video, in seconds. */
  const clock = () => {
    const said = /(\d+):(\d\d)\s*\/\s*(\d+):(\d\d)/.exec(document.body.innerText);
    return said ? { now: said[1] * 60 + +said[2], whole: said[3] * 60 + +said[4] } : { now: NaN, whole: NaN };
  };
  const moveTo = async (share) => {
    const slider = document.querySelector("input[type=range]");
    slider.value = String(+slider.min + share * (slider.max - slider.min));
    for (const type of ["input", "change"]) slider.dispatchEvent(new Event(type, { bubbles: true }));
    await rest(500);
  };
  const choose = async (film) => {
    const bytes = Uint8Array.from(atob(films[film]), (letter) => letter.charCodeAt(0));
    const chosen = new DataTransfer();
    chosen.items.add(new File([bytes], `${film}.mp4`, { type: "video/mp4" }));
    const input = document.querySelector("input[type=file]");
    input.files = chosen.files;
    input.dispatchEvent(new Event("change", { bubbles: true }));
    await until("the tools", () => named(words.tools.split));
    await until("the picture", () => [...document.querySelectorAll("video")].some((video) => shown(video) && video.readyState >= 2 && !video.seeking));
  };

  /** What a person's thumb and eye would trip over on the screen as it stands. */
  const tidy = () => {
    const wrong = [];
    if (document.documentElement.scrollWidth > innerWidth) wrong.push("the page scrolls sideways");
    for (const each of front().querySelectorAll("button, a, input[type=range], [role=slider]")) {
      if (!shown(each) || each.closest("[aria-hidden=true]")) continue;
      const { left, right, top, bottom, width, height } = each.getBoundingClientRect();
      if (width < 43.5 || height < 43.5) wrong.push(`"${nameOf(each)}" is ${Math.round(width)} × ${Math.round(height)}`);
      if (left < -0.5 || top < -0.5 || right > innerWidth + 0.5 || bottom > innerHeight + 0.5) wrong.push(`"${nameOf(each)}" leaves the screen`);
    }
    for (const each of front().querySelectorAll("*")) {
      if (each.childElementCount || !shown(each) || each.closest("[aria-hidden=true]")) continue;
      if (each.scrollWidth > each.clientWidth + 1 && getComputedStyle(each).overflowX !== "visible") wrong.push(`cut off: "${nameOf(each)}"`);
    }
    for (const texts = document.createTreeWalker(front(), NodeFilter.SHOW_TEXT); texts.nextNode();) {
      const text = texts.currentNode;
      if (!shown(text.parentElement)) continue;
      for (const { 0: word, index } of text.data.matchAll(/[^\s-]+/g)) {
        const range = document.createRange();
        range.setStart(text, index);
        range.setEnd(text, index + word.length);
        const lines = [...range.getClientRects()].map((box) => box.top);
        if (Math.max(...lines) - Math.min(...lines) > 5) wrong.push(`"${word}" breaks inside the word`);
      }
    }
    if (wrong.length) throw new Error(wrong.join("; "));
  };

  const savedFilm = async () => {
    const folder = await (await navigator.storage.getDirectory()).getDirectoryHandle("saved").catch(() => null);
    for await (const [name, handle] of folder?.entries() ?? []) {
      if (name.endsWith(".mp4")) return handle.getFile(); // beside it, while it is written, Chrome keeps a part of its own
    }
    throw new Error("no saved film in the phone's storage");
  };
  /** The film's size, length, and its colours at each moment: `at` in seconds, x and y as shares of the picture. Without an x, how
   * much of the picture's width is white there. */
  const seen = async (blob, moments) => {
    const address = URL.createObjectURL(blob);
    const video = Object.assign(document.createElement("video"), { muted: true, playsInline: true, preload: "metadata", src: address });
    const heard = (type) => new Promise((done, fail) => {
      video.addEventListener(type, done, { once: true });
      video.addEventListener("error", () => fail(new Error(`the saved film doesn't play: ${video.error?.message}`)), { once: true });
    });
    await heard("loadedmetadata"); // an iPhone loads the rest at the first jump
    const [width, height] = [video.videoWidth, video.videoHeight];
    const context = new OffscreenCanvas(width, height).getContext("2d", { willReadFrequently: true });
    const colours = [];
    for (const { at, x, y } of moments) {
      const there = heard("seeked");
      video.currentTime = at;
      await there;
      await new Promise((done) => (video.requestVideoFrameCallback(done), setTimeout(done, 200)));
      context.drawImage(video, 0, 0);
      const row = (from, count) => context.getImageData(from, Math.floor(y * height), count, 1).data;
      if (x === undefined) colours.push(row(0, width).filter((value, index, all) => index % 4 === 0 && Math.min(value, all[index + 1], all[index + 2]) > 200).length / width);
      else colours.push([...row(Math.floor(x * width), 1)].slice(0, 3));
    }
    const { duration } = video;
    video.removeAttribute("src");
    video.load(); // or it goes on asking for the address
    URL.revokeObjectURL(address);
    return { width, height, duration, colours };
  };
  const alike = (what, one, other) => near(`${what} (${one} and ${other})`, Math.max(...one.map((value, index) => Math.abs(value - other[index]))), 0, 16);
  /** Holds the player's picture against the film's own at that moment, and says the moment. A slow phone draws it a while after the
   * player says it is there: at first it is black, and after a pause the one before. */
  const playerShows = async (film) => {
    const video = [...document.querySelectorAll("video")].find(shown);
    await until("the player's picture", () => video.readyState >= 2 && !video.seeking);
    const context = new OffscreenCanvas(20, 20).getContext("2d", { willReadFrequently: true });
    const at = video.currentTime, own = (await seen(original(film), [{ at, x: 0.2, y: 0.5 }])).colours[0];
    for (const end = performance.now() + 5000; ; await rest(100)) {
      context.drawImage(video, 0, 0, 20, 20);
      try {
        alike(`the player's picture at ${at} s`, [...context.getImageData(4, 10, 1, 1).data].slice(0, 3), own);
        return at;
      } catch (error) {
        if (performance.now() > end) throw error;
      }
    }
  };
  /** How loud the sound is in each 10 ms, 0 to 1. */
  const loudness = async (blob) => {
    const sound = await new OfflineAudioContext(1, 1, 48_000).decodeAudioData(await blob.arrayBuffer());
    const samples = sound.getChannelData(0);
    const levels = Array.from({ length: Math.floor(sound.duration * 100) }, (_, index) => {
      const some = samples.subarray(index * 480, (index + 1) * 480);
      return Math.sqrt(some.reduce((sum, value) => sum + value * value, 0) / some.length);
    });
    return { duration: sound.duration, levels };
  };
  const original = (film) => new Blob([Uint8Array.from(atob(films[film]), (letter) => letter.charCodeAt(0))], { type: "video/mp4" });
  let started = false;
  const save = async () => {
    if (!started) await press(words.save.start);
    started = false;
    await until("the end of saving", () => named(words.save.done), 90);
    await until("the words that it's saved", () => front().innerText.includes(words.save.saved.slice(0, -1)));
    const file = await savedFilm();
    const sum = new Uint8Array(await crypto.subtle.digest("SHA-256", await file.arrayBuffer()));
    (window.phoneSaved ??= []).push([...sum].map((byte) => byte.toString(16).padStart(2, "0")).join("")); // check-phone.ts holds the film handed over against it
    return file;
  };

  window.phoneSteps = {
    async start() {
      await until("the first button", () => named(words.start.choose));
      const own = await fetch("./index.html"); // as the shell reads a film that another app hands over
      if (own.status >= 400) throw new Error(`the app can't read its own files: ${own.status}`);
      tidy();
    },
    async opened() {
      await choose("wide");
      near("the video's length", clock().whole, 10, 0);
      await until("the strip's pictures", () => document.querySelectorAll("canvas").length > 2);
      await playerShows("wide");
      tidy();
    },
    async played() {
      await press(words.player.play);
      await until("the second second", () => clock().now >= 2, 10);
      await press(words.player.pause);
      const { now } = clock();
      await rest(1200);
      near("the time after a pause", clock().now, now, 0);
    },
    async pausesCut() {
      await press(words.tools.pauses);
      await says(/1 pause cut/);
      near("the length without its pause", clock().whole, 8.5, 0.5);
      tidy();
    },
    async startCut() {
      await moveTo(1 / 8.5);
      await press(words.tools.cutLeft);
      near("the length without its first second", clock().whole, 7.5, 0.5);
      near("the line after a cut at its left", clock().now, 0, 0);
    },
    /** Plays over the pause that was cut, where the player's other film takes over. */
    async crossed() {
      await moveTo(1 / 7.5);
      await press(words.player.play);
      await until("the fourth second", () => clock().now >= 4, 15);
      await press(words.player.pause);
      // The film's first second and the pause's 1.5 s are gone, and the clock counts whole seconds.
      near("the film's own time after the cut", await playerShows("wide"), clock().now + 3, 0.6);
      await moveTo(0);
    },
    async shapes() {
      await press(words.tools.shape);
      tidy();
    },
    async shaped() {
      await press("9:16", true);
      await press(words.shape.done);
      const video = [...document.querySelectorAll("video")].find(shown);
      near("the picture's shape", video.clientWidth / video.clientHeight, 9 / 16, 0.02);
      tidy();
    },
    async saveSheet() {
      await press(words.save.open);
      await until("a size", () => named("1080p", true));
      tidy();
    },
    /** A step of its own: a hidden phone on a busy computer needs more than the minute that a step has. */
    async saving() {
      await press(words.save.start);
      started = true;
      await until("the end of saving", () => named(words.save.done), 45).catch(() => {});
    },
    async saved() {
      const file = await save();
      // What's left of the film: 1 to 3.25 s, then 4.75 to 10 s.
      const film = await seen(original("wide"), [...[1.5, 2.5, 4.9, 5.1, 9.7].map((at) => ({ at, x: 0.2, y: 0.5 })), { at: 5.5, y: 0.5 }]);
      const result = await seen(file, [...[0.5, 1.5, 2.4, 2.6, 7.2].map((at) => ({ at, x: 0.25, y: 0.5 })), { at: 3, y: 0.5 }, { at: 3, x: 0.5, y: 0.5 }]);
      const bar = film.colours.pop(), wider = result.colours.splice(5, 1)[0];
      near("the bar's share of the width, cut and not squeezed", wider, bar * (16 / 9) ** 2, 0.02);
      near("its width", result.width, 1080, 8); // some encoders take only whole blocks of 16
      near("its height", result.height, 1920, 8);
      near("its length", result.duration, 7.5, 0.07);
      film.colours.forEach((colour, index) => alike(`its picture, part ${index + 1}`, result.colours[index], colour));
      alike("the bar in its middle", result.colours[5], [255, 255, 255]);
      const { duration, levels } = await loudness(file);
      near("its sound's length", duration, result.duration, 0.07);
      const back = levels.findIndex((level, index) => index > 220 && level > 0.05) / 100;
      near("where the tone comes back, with its colour at 2.5 s", back, 2.5, 0.06);
      if (!(levels[100] > 0.1 && levels[230] < 0.01 && levels[700] > 0.1)) throw new Error(`the sound is wrong: ${levels[100]} in the tone, ${levels[230]} in the rest, ${levels[700]} at the end`);
      tidy();
    },
    async undone() {
      await press(words.save.done);
      for (let step = 0; step < 3; step++) await press(words.undo);
      near("the length with everything back", clock().whole, 10, 0);
    },
    async uprightOpened() {
      await press(words.menu.open);
      tidy();
      await press(words.menu.another);
      if (named(words.another.yes)) await press(words.another.yes);
      await choose("upright");
      near("the length of the upright film", clock().whole, 4, 0);
      const video = [...document.querySelectorAll("video")].find(shown);
      near("the upright film's shape", video.clientWidth / video.clientHeight, 9 / 16, 0.02);
      tidy();
    },
    async uprightSaved() {
      await press(words.save.open);
      const file = await save();
      const film = await seen(original("upright"), [{ at: 1.5, x: 0.7, y: 0.7 }]);
      const result = await seen(file, [{ at: 1.5, x: 0.7, y: 0.7 }, { at: 1.5, x: 0.1, y: 0.1 }, { at: 1.5, x: 0.9, y: 0.1 }]);
      near("the upright film's width", result.width, 360, 8);
      near("the upright film's height", result.height, 640, 0);
      near("the upright film's length", result.duration, 4, 0.07);
      alike("the upright film's picture", result.colours[0], film.colours[0]);
      alike("its white corner, top left", result.colours[1], [255, 255, 255]);
      alike("its corner top right", result.colours[2], film.colours[0]);
      const [was, is] = [await loudness(original("upright")), await loudness(file)];
      near("the upright film's sound's length", is.duration, 4, 0.07);
      // Over 0.2 s, since where a wave is cut into 10 ms changes how loud each one is.
      const loud = ({ levels }, at) => levels.slice(at - 10, at + 10).reduce((sum, level) => sum + level, 0) / 20;
      for (const at of [50, 200, 350]) near(`its sound at ${at / 100} s, once ${loud(was, at)}`, loud(is, at) / loud(was, at), 1, 0.1);
      await press(words.save.done);
    },
  };
  if (iPhone) window.phoneSteps.shareSheet = async () => {
    // The phone answers this call once somebody closes the sheet, and nobody here does. So an answer says that none opened.
    let asked = false, answer;
    shell.nativePromise = (part, does, what) => {
      const said = ask(part, does, what);
      if (part === "Sharing" && does === "save") {
        asked = true;
        said.then((reply) => { answer = JSON.stringify(reply); }, (error) => { answer = String(error?.message ?? error); });
      }
      return said;
    };
    await press(words.save.open);
    await press(words.save.start);
    await until("the film handed to the phone's share sheet", () => asked, 50);
    await rest(4000); // the sheet's way up
    if (answer !== undefined) throw new Error(`the phone's share sheet didn't open: ${answer}`);
  };
})();
