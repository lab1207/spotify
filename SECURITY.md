# Security policy

## The short version

soundwave is a static audio player. The audio and cover art are served from the repository, and there is no backend, account system, database, or analytics. Playback uses the third-party APlayer library.

## Supported versions

The `main` branch is the supported version. Cloudflare Pages deployments are built from it.

## Reporting a vulnerability

Please **do not** open a public issue for a security problem.

Use GitHub's private vulnerability reporting:

1. Go to the repository's **Security** tab.
2. Choose **Report a vulnerability**.
3. Include a description, reproduction steps, and the affected browser, operating system, or command-line environment.

If private reporting is unavailable, contact the maintainer through their GitHub profile: <https://github.com/lab1207>.

## Scope

Things worth reporting include:

- script injection through track metadata or rendered labels
- a reachable dependency or CDN compromise affecting APlayer, fonts, or the deployed site
- a hosting configuration that exposes data beyond the public site and audio files
- a way to make playback or star-count requests contact an unexpected destination

The following are generally out of scope:

- issues that require a compromised browser extension, a rooted device, or local malware
- social engineering
- scanner output without a reachable impact
- missing security headers on a preview URL you configured yourself
- GitHub API rate limits or ordinary service outages

## Privacy model

- No accounts, playback history, analytics, or tracking pixels.
- Audio and artwork are served from the same static deployment.
- APlayer's CSS and JavaScript load from jsDelivr, and fonts load from Google Fonts. These third parties receive ordinary request metadata such as IP address and user agent.
- The only data request made by the app itself is the public GitHub star count. It carries no listening data.
- Star counts may be cached in local storage. A failed lookup shows a dash instead of an invented count.
