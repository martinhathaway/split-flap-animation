# Contributing

Thanks for your interest in improving Split-Flap Animation.

## Development setup

```bash
git clone https://github.com/martinhathaway/split-flap-animation.git
cd split-flap-animation
npm install
npm run dev
```

Useful scripts:

| Command              | Purpose                      |
| -------------------- | ---------------------------- |
| `npm run dev`        | Run the demo with hot reload |
| `npm test`           | Run unit tests               |
| `npm run lint`       | ESLint                       |
| `npm run format`     | Prettier write               |
| `npm run typecheck`  | TypeScript check             |
| `npm run build`      | Build the library to `dist/` |
| `npm run build:demo` | Build the static demo        |

## Pull requests

1. Open an issue first for larger changes so we can align on approach.
2. Keep PRs focused on one concern.
3. Ensure `npm run lint`, `npm run typecheck`, `npm test`, and `npm run build` pass locally.
4. Update `CHANGELOG.md` under `[Unreleased]` when the change is user-facing.
5. Fill out the pull request template.

## Code style

- TypeScript with strict settings
- Prettier for formatting (run `npm run format` before committing)
- Prefer small, readable public APIs over clever internals

## Reporting bugs / requesting features

Use the GitHub issue templates. Include a minimal reproduction when reporting bugs.

## Code of conduct

This project follows the [Code of Conduct](./CODE_OF_CONDUCT.md). By participating, you agree to uphold it.

## License

By contributing, you agree that your contributions will be licensed under the [MIT License](./LICENSE).
