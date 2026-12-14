# Contributing

Thanks for helping out. Contributions of all sizes are welcome.

## Set up

Requires Node.js 22+ and [pnpm](https://pnpm.io).

```sh
pnpm install
pnpm dev
```

## Before you open a pull request

Run the checks locally:

```sh
pnpm lint
pnpm typecheck
pnpm test
```

## Pull requests

- Changes go through pull requests into `main`. Pull requests are squash-merged.
- The CI job `checks` must pass before a pull request can be merged.
- If you open a pull request from a fork, CI waits until a maintainer approves the run.

## License

By contributing you agree that your contributions are licensed under the [MIT License](LICENSE).
