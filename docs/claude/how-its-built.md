# How it's built

Moved word for word from `CLAUDE.md` › *How it's built* on 2026-12-10, so a chat reads it only when its task needs it.

| Part | Files |
|---|---|
| Window (Vite, plain TypeScript) | `app/src/`: `main.ts` picks the screen; `start-view.ts`, `clip-view.ts`, `preview-view.ts`; `preview/` (`frames.ts` Mediabunny's frames by timestamp, `clock.ts` the sound's clock, `compositor.ts` WebGL2, `player.ts`); `export-view.ts` and `export/` (the picture encoded by WebCodecs through the preview's own compositor and captions, presets, the captions file); `problems.ts` (the window's errors to the log); `words.ts` holds **every word shown**; `shared/` the types both sides use (`app-api.ts`, `media.ts`, `time.ts` in flicks) |
| Main process (Electron) | `app/electron/`: `main.ts` (the window, its messages, `media://`), `clips.ts` (opened files and what's made from them), `probe.ts` (ffprobe's facts), `ffmpeg-jobs.ts` (which copies a clip needs, and FFmpeg's arguments), `jobs.ts` (one FFmpeg at a time, below normal priority), `exports.ts` and `export-sound.ts` (the window's picture written to disk, then FFmpeg adds the cut sound at YouTube's loudness), `media-response.ts` (byte ranges), `paths.ts`, `targets.ts`, `preload.ts` (the only bridge) |
| Website | `site/`: static pages with their shared parts written in at build time (`vite.config.ts`, `src/header.ts`, `src/footer.ts`, `src/downloads.ts` from `app/scripts/release-files.ts`); links, feedback and the licenses list from the public `@hubnx/web-parts` pinned by commit; colours from `brand/colors.css`, as the app's. Out of search (`src/site.ts` › `INDEXED`) until release 1's files are served |
| FFmpeg | `ffmpeg/build.sh` (pinned FFmpeg 9.0.2, x264, zimg; GPLv3, no x265 or nonfree), `ffmpeg/builds.json` (each build's SHA-256), the release `ffmpeg-9.0.2-1` (the builds and their sources: GPL's source offer) |
