# hubnx Video on a phone, 1.0

For iPhone, iPad and Android phones and tablets, by the end of December 2026. Paths are under `app/`.

## 1. Conclusion first

- **One video, one screen**: choose it, cut it, give it a shape, save it. Nothing else in 1.0.
- **What leads**: *Pauses* takes out every pause of a second or more in one press, says how much shorter the video got,
  and is undone in one press. 4K, no watermark, no account, free.
- **The desktop's own engine where it can be**: the edit and its undo, the pauses, the crop, the sizes, bitrates and frame
  rates are the same files (`src/shared`, `src/edit`, `src/export/presets.ts`, `src/shorts/view.ts`). FFmpeg isn't on
  phones: there, Mediabunny reads and writes the file, and the phone's own encoders make the picture and the sound. Its
  cipher for locked films is left out of the page (`phone/vite.config.ts`): the app opens none, and so brings no encryption
  of its own, which the stores ask about.
- **A page in a native shell**, in `phone/`. The page can reach nothing on the web (its content policy), so a video can't
  leave the phone.

| Rejected | Why |
|---|---|
| The desktop's window made narrow | Built around words and a transcript, whose speech model is a 670 MB download |
| Captions in 1.0 | The same model. Phones have speech recognition of their own, to be measured next |
| Several videos, music, titles | The tracks they need aren't built yet, on the desktop either (1.3) |
| The desktop's preview (frames decoded in the page, drawn in WebGL) | A phone's own player shows HDR right and uses less battery. Without captions there's nothing to draw over it |
| Handles on each piece | A finger hides what it drags. A line that stays put and a strip that moves show the exact frame |

## 2. The screen

```
+------------------------------+
| hubnx Video      [ Save ] (⋯)|  48
|                              |
|         the picture          |  what's left; dragged to place it once it has a shape
|                              |
| 0:11 / 1:02     ▶      ↶  ↷  |  44
| ------o--------------------- |  36  the whole video: jump anywhere
| [pictures  ][pic|tures ][pic]|  64  the strip: slides under a line that stays put
| Split Cut left Cut right Delete Pauses Shape   60
+------------------------------+
```

- **Before a video**: the name, a sentence, *Choose a video*, the promise, and *Carry on where you were* when one is kept.
- **The piece under the line is the chosen one**, outlined; there is no selecting. *Split* cuts there; *Cut left* and *Cut
  right* take out what's between the line and the piece's start or end; *Delete* takes the piece out, never the last one.
- **Pauses** listens once, then cuts by the desktop's own rule (`src/shared/cuts.ts` › `SILENCE`).
- **Shape**: as filmed, 9:16, 4:5 or 1:1, one place for the whole video, set by dragging the picture.
- **Save** offers 720p, 1080p and 4K, as far as the video has them and the phone can encode them, 1080p chosen. A cropped
  shape is saved 1080 wide. Then the phone's own photos or share sheet take it.
- **The menu** (⋯): choose another, feedback, version. *Privacy* and the licenses are at the foot of the first screen, where leaving the page loses nothing.
- Words under every tool, 44 px or more to press. Held upright on a phone; a tablet turns, the same column in the middle.
  Light and dark follow the phone.

## 3. The engine

| Decision | Why |
|---|---|
| The film stays the file it is, read in pieces | A minute of 4K is 400 MB; a page may hold a fraction of that |
| Every frame of the output asked for by its moment, at one steady rate | A phone films at a varying rate; the desktop's export does the same (`src/export/export-video.ts`) |
| Picture and sound encoded side by side, into a file in the page's private storage | One after the other, the writer would hold a whole track in memory |
| Sound joined to the exact sample, a few milliseconds faded at each cut | No drift over many cuts, no clicks |
| Sound saved at 44.1 or 48 kHz, one or two channels | All an Android phone's AAC encoder takes (Chromium's `audio_encoder.cc`, read 2026-12-23) |
| Strip pictures are key frames | One decode each, instead of up to 30 |
| The film is copied into the page's storage in the background | The chooser's file is gone once the phone closes the app |
| Saving goes on when the app is hidden, and says so if the phone stopped it | An iPhone takes the encoder away from an app in the background |

**The oldest phones**: iOS 26, the first whose pages can encode sound (`AudioEncoder`), and Android 10 with an up-to-date
web view.

**An iPhone's own films** reach the page converted when they come from Photos (H.264, no HDR: WebKit's
`WKFileUploadPanel.mm` asks for the "compatible" form) and as they are from Files (HEVC, often HDR).

**What an app's page can do**, measured in the app itself on hidden iPhones and an iPad (iOS 26.2, 2026-12-23). A simulator uses
the computer's processor, so these show what works, never how fast a phone is or how much memory it gives:

| Asked | Found |
|---|---|
| Making a film | H.264 up to 4K, HEVC at 1080p; sound as AAC and as Opus. 3 s of 1080 × 1920 with sound in 2.1–2.6 s, 1 s of 4K in 2.8–3.9 s |
| Reading one | H.264, HEVC, HEVC in 10 bits; not AV1. An HDR picture comes out in ordinary colours, drawn flat or by WebGL alike |
| Keeping one | 20 MB written in 44–91 ms, room for 10 GB; the phone may still clear it (`persisted` is false) |
| Two players taking turns at a cut | A jump takes 21–45 ms, playing on 4–73 ms, and neither needs a touch |
| Keeping the screen on | Only from a press, so it's asked for at *Save video* |

The app is reached at an address of its own, so the page's policy lets it connect to that address alone: there the phone lays a
film that another app hands over. On an Android phone that address is `video.hubnx.com`, answered by the app itself, which is why
the app has its own page of privacy: a link to the website's would open the app's first page over the editor.

## 4. Proof

- Unit tests: the cuts and their limits, the joins to the sample, the player's changes at a cut, a kept film half copied.
- In a real browser, on a film made in the page (a colour a second, a tone with a silence in it): it opens, one pause is
  found, a cut and a 9:16 save, and the saved file read back has the right length, size, colours at the right times, and
  sound as long as its picture.
- The same steps in the app on an iPhone SE, the largest iPhone, an iPad, and an Android phone and tablet, light and dark.

## 5. Next

Captions from the phone's own speech recognition, following the speaker, zooming the strip with two fingers, several
videos, and a project that goes on to the computer: the edit is already the desktop's own shape.
