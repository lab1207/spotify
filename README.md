<div align="center">
  <img src="assets/favicon.svg" width="68" height="68" alt="soundwave mark" />
  <h1>soundwave</h1>
  <p><em>Quiet signal. Clear sound.</em></p>
  <p><strong>Three original ambient sketches. A player built to get out of the way.</strong><br />
  Real playback, a queue, search, and keyboard shortcuts.<br />
  No account, no algorithm, no copyrighted audio.</p>

  <p>
    <a href="https://soundwave-8zb.pages.dev/"><img src="https://img.shields.io/badge/live-soundwave--8zb.pages.dev-d8f064?style=flat-square" alt="Live site" /></a>
    <a href="LICENSE"><img src="https://img.shields.io/badge/license-GPL--3.0-d8f064?style=flat-square" alt="GPL-3.0 license" /></a>
    <a href="https://github.com/lab1207/soundwave/stargazers"><img src="https://img.shields.io/github/stars/lab1207/soundwave?color=d8f064&label=stars&style=flat-square" alt="GitHub stars" /></a>
    <a href="THIRD_PARTY_NOTICES.md"><img src="https://img.shields.io/badge/audio-original-d8f064?style=flat-square" alt="Original audio" /></a>
    <img src="https://img.shields.io/badge/account-none-5c6b60?style=flat-square" alt="No account" />
  </p>
  <p><sub>If soundwave helps you focus, a star helps someone else find the quiet. <a href="https://github.com/lab1207/soundwave/stargazers"><strong>Star the repo &rarr;</strong></a></sub></p>
</div>

<br />

![soundwave desktop preview](assets/preview-desktop.webp)

<img src="assets/preview-mobile.webp" alt="soundwave on a phone" width="320" />

## Why it exists

Most music players are built to keep you scrolling. Soundwave is built to get out of the way. It is a single-page demo with three original ambient sketches, real HTML5 audio controls, and a deliberately small feature set.

- **Three original tracks** — “Glass Harbor”, “Night Transit”, and “Paper Sun”, synthesized in the repo.
- **Real playback** — play, pause, seek, skip, volume, loop, and queue powered by [APlayer](https://github.com/DIYgod/APlayer).
- **Search and queue** — filter the library by mood, then play from the custom track list or APlayer’s queue.
- **Keyboard first** — `Space` to play/pause, arrows to seek, `M` to mute, `N` for next, `/` to search.
- **Responsive shell** — a full desktop library and an off-canvas mobile drawer.
- **Honest by default** — no fake listener counts, no crypto, no account, and no copyrighted music. A live GitHub star button scales from `xs` to `xl`, and shows an em dash when the count cannot be fetched.

## Stack

- Plain HTML, CSS, and JavaScript — no build step or package install.
- [APlayer 1.10.1](https://github.com/DIYgod/APlayer) for audio playback. APlayer is MIT licensed; its copyright notice is retained in [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).
- [Syne](https://fonts.google.com/specimen/Syne), [DM Sans](https://fonts.google.com/specimen/DM+Sans), and [DM Mono](https://fonts.google.com/specimen/DM+Mono) under the SIL Open Font License.
- GitHub REST API for the optional live star counts. If it is rate-limited or unavailable, the page falls back to an em dash rather than inventing a number.

## Run locally

```bash
git clone https://github.com/lab1207/soundwave.git
cd soundwave
python -m http.server 4303
```

Open <http://127.0.0.1:4303>. You can use any static file server; there is no build step.

## Keyboard shortcuts

| Key | Action |
| --- | --- |
| `Space` | Play or pause |
| `←` / `→` | Seek back or forward 5 seconds |
| `M` | Mute or unmute |
| `N` | Next track |
| `/` | Focus the track search |
| `Esc` | Close the mobile library or leave search |

## Regenerate the audio

The three MP3s in `assets/audio/` are generated from scratch. The script uses sine waves, chord progressions, and envelopes, then compresses the result with ffmpeg.

```bash
python scripts/generate_audio.py
```

Requirements: Python 3.10+, NumPy, and ffmpeg on your `PATH`. The generated files are 36 seconds, mono, 22.05 kHz, 128 kbps MP3.

## Project structure

```
soundwave/
├── index.html
├── style.css
├── app.js
├── assets/
│   ├── audio/           # original generated tracks
│   ├── covers/          # original SVG cover art
│   ├── favicon.svg
│   └── preview-*.webp
├── scripts/
│   └── generate_audio.py
├── THIRD_PARTY_NOTICES.md
├── LICENSE
└── README.md
```

## Deploy your own copy

Production is served by Cloudflare Pages at <https://soundwave-8zb.pages.dev/>. The player is static:

```bash
npx wrangler pages deploy . --project-name soundwave --branch main
```

For a fresh account, create the project once with `npx wrangler pages project create soundwave --production-branch main`. Any static host works too.

## License

[GNU General Public License v3.0 or later](LICENSE).

This program is free software: you can redistribute it and/or modify it under the terms of the GNU General Public License as published by the Free Software Foundation, either version 3 of the License, or (at your option) any later version. It comes with **no warranty**. If you distribute a modified version, you must make the corresponding source available under the same license.

Soundwave is an independent project. It is not affiliated with Spotify or any streaming service. All audio and cover art in this repository are original to the project.
