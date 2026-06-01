# Contributing to ai-testcase-generator

Thanks for contributing! The codebase is a clean three-stage pipeline of pure
functions, which makes it easy to extend and test.

## Development setup

```bash
git clone https://github.com/fkhb90/ai-testcase-generator.git
cd ai-testcase-generator
npm install
```

## Common tasks

| Command              | What it does                                   |
| -------------------- | ---------------------------------------------- |
| `npm test`           | Run the Vitest suite                           |
| `npm run test:watch` | Re-run tests on change                         |
| `npm run typecheck`  | Type-check without emitting                    |
| `npm run build`      | Compile TypeScript to `dist/`                  |
| `npm run dev -- ...` | Run the CLI from source, e.g. `-- list x.yaml` |

## Architecture

```
parseSpec → extractOperations → deriveCases → renderSuite
  (openapi.ts)     (openapi.ts)     (cases.ts)    (render.ts)
```

Each stage is a pure function with no I/O — only `cli.ts` reads and writes
files. New generation logic (more case types, more formats) should go in
`cases.ts` / `render.ts` and **must** come with unit tests.

## Conventions

- TypeScript strict mode, 4-space indent, single quotes, semicolons.
- [Conventional Commits](https://www.conventionalcommits.org/).
- The core must stay offline and deterministic. Any LLM feature must be optional and key-gated.
- Surface errors; never emit a silently-empty or misleading test file.

## Pull requests

1. Branch, add tests, run `npm test` and `npm run typecheck`.
2. Update `CHANGELOG.md` under `[Unreleased]`.
3. Open a PR describing what changed and why.
