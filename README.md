# YouTube Music Desktop

A desktop app for [YouTube Music](https://music.youtube.com) on macOS, Windows and Linux, built with Electron.

**[Website](https://matheusgrandi.github.io/youtube-music-desktop/)** · **[Download](https://matheusgrandi.github.io/youtube-music-desktop/download)** · [Install notes](https://matheusgrandi.github.io/youtube-music-desktop/install) · [FAQ](https://matheusgrandi.github.io/youtube-music-desktop/faq)

- Media keys and the system Now Playing controls
- Tray / menu-bar icon with the current track and playback controls
- A notification when the track changes
- Close to tray, launch at login, notifications on/off, remembered window size and position
- A notice when a new version is out

The installers are not signed, so each system warns on first launch. The [install notes](https://matheusgrandi.github.io/youtube-music-desktop/install) show how to open the app.

This is an unofficial project. It is not affiliated with or endorsed by Google or YouTube.

## Development

Requires Node.js 22+ and [pnpm](https://pnpm.io).

`pnpm install` also downloads the Electron binary (a postinstall step), so `pnpm dev` works right after cloning.

| Task                                  | Command             |
| ------------------------------------- | ------------------- |
| Install dependencies                  | `pnpm install`      |
| Run the app (opens music.youtube.com) | `pnpm dev`          |
| Build                                 | `pnpm build`        |
| Lint                                  | `pnpm lint`         |
| Format                                | `pnpm format`       |
| Typecheck                             | `pnpm typecheck`    |
| Unit tests                            | `pnpm test`         |
| Run the website locally               | `pnpm docs:dev`     |
| Build the website                     | `pnpm docs:build`   |
| Preview the built website             | `pnpm docs:preview` |

Linter and formatter: [Biome](https://biomejs.dev) (one tool for both). Tests use [Vitest](https://vitest.dev).

The window uses Electron's default session, which is stored on disk, so a Google sign-in survives restarts.

The [website](https://matheusgrandi.github.io/youtube-music-desktop/) is built from `docs/` with [VitePress](https://vitepress.dev) and published to GitHub Pages on every release.

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md). To report a security problem, see [SECURITY.md](SECURITY.md).

## License

[MIT](LICENSE)
