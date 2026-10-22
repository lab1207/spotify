# Contributing to soundwave

Thanks for considering a contribution. soundwave is a small ambient music player with original synthesized tracks, a custom queue, and keyboard shortcuts. Focused fixes and accessibility improvements are welcome.

## Before you start

- For a bug, open an issue with the browser and reproduction steps. Do not submit copyrighted audio or artwork that you do not own.
- For a larger feature, open an issue first so we can agree on scope.
- For security issues, do not open a public issue; see [SECURITY.md](SECURITY.md).

## Local setup

```bash
git clone https://github.com/lab1207/soundwave.git
cd soundwave
python -m http.server 4303
```

Open <http://127.0.0.1:4303>. Any static file server works; there is no build step.

## Before opening a pull request

```bash
node --check app.js
python -m py_compile scripts/generate_audio.py
```

There is no build step. Audio regeneration additionally requires Python 3.10+, NumPy, and ffmpeg on your PATH.

## Guidelines

- Keep the audio and cover art original or generated in the repository. Do not add copyrighted media.
- Keep APlayer's MIT notice in `THIRD_PARTY_NOTICES.md`. The rest of the project remains GPL-3.0-or-later.
- Keep the site static: no backend, account, analytics, or tracking.
- Preserve real playback, queue behavior, keyboard controls, reduced-motion support, and all five star-button sizes.
- Use real public GitHub star counts or the honest fallback; never invent a number.
- Check the mobile library, empty search, playback errors, and unavailable-API states when changing the interface.

## Commit messages

Short and imperative is perfect:

```text
Fix the empty state after a failed request
Improve keyboard focus in the main navigation
```

## Review

A maintainer will review as soon as possible. Small, focused pull requests are easier to merge than large rewrites. If a change is declined, it is usually about scope or the project's static and privacy constraints, not about you.

## License

By contributing, you agree that your contribution is licensed under the [GNU General Public License v3.0 or later](LICENSE).
