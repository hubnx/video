# hubnx Video

**A free video editor for people who talk to a camera: captions, pauses cut in one click, a clean voice and vertical
shorts, on your own computer.**

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="site/public/screens/clean-up-dark.webp" />
  <img src="site/public/screens/clean-up-light.webp" alt="hubnx Video with a talk open: the preview with its captions, the transcript with each long pause marked, and Clean up, which cuts them all in one click." width="760" />
</picture>

Drop in a video of yourself talking. hubnx Video writes its captions, marks every long pause, takes the hum out of your
voice and turns it into a 9:16 short that follows you. Then it exports up to 4K, with no watermark and no account.

[Download](https://video.hubnx.com/?from=github) · [Leaving Premiere Rush](https://video.hubnx.com/premiere-rush-alternative/) ·
[Privacy](https://video.hubnx.com/privacy/) · [Send feedback](https://video.hubnx.com/feedback/)

## What it does

- **Captions** as it listens, in English and 24 other European languages: subtitles or word by word, burned into the
  video or saved as an .srt file for YouTube.
- **Edit by the transcript.** Select words and press Delete to cut them from the video. Struck words stay visible, and
  *Put back* brings them back.
- **Every long pause cut in one click**, each one shown first and kept or undone on its own. Possible "um"s are
  underlined for you to cut.
- **A clean voice.** One switch takes hum and room noise out from under your voice, and says how long it will take
  before it starts.
- **Vertical shorts.** A landscape talk becomes 9:16 for YouTube Shorts, TikTok and Reels. The frame finds the speaker
  and follows them, and you can drag it where you want it.
- **Export up to 4K** at the loudness YouTube recommends, or as a 1080 × 1920 short. No watermark, ever.

Everything happens on your computer. It works offline once its speech model (about 670 MB) is downloaded, and your
videos are never uploaded.

## Download

For Mac (macOS 13 or later, Apple chip or Intel), Windows 10 and 11, and 64-bit Linux (an AppImage or a .deb), from
[video.hubnx.com](https://video.hubnx.com/download/) or this repository's
[releases](https://github.com/hubnx/video/releases). On Mac, on Windows and as an AppImage it updates itself; the .deb
tells you when a new version is out.

## What's missing for you?

We want hubnx Video to be the best free, open-source video editor there is, and we work on it every day. If it tripped
you up, or you looked for something and didn't find it, [tell us](https://video.hubnx.com/feedback/).

## For developers

- **Electron and TypeScript**, in one direction: window → preload → main process → FFmpeg. The main process starts
  in [app/electron/main.ts](app/electron/main.ts), the window in [app/src/](app/src/).
- **Local models only**: speech by NVIDIA's Parakeet v3 through sherpa-onnx, with Silero for voice detection; voice
  clean-up by DPDFNet-2; the speaker found by MediaPipe. The window can't reach the web: its content policy allows
  only the app's own files.
- **The plan and its measurements** are in [docs/plan.md](docs/plan.md): every rival compared, each release, and what
  was measured before anything was promised.

## Build it yourself

You need Node 24 and [pnpm](https://pnpm.io). From `app/`:

```sh
pnpm install
pnpm ffmpeg mac-arm64   # or mac-x64, win-x64, linux-x64: the FFmpeg the app carries
pnpm dev
```

Tests and the type check: `pnpm test` and `pnpm typecheck`. More in [CONTRIBUTING.md](CONTRIBUTING.md).

## Licence

[AGPL-3.0](LICENSE). Contributions are welcome under the contributor agreement in
[CONTRIBUTING.md](CONTRIBUTING.md).

hubnx Video is a product of [Hub Nexus](https://www.hubnx.com/).
