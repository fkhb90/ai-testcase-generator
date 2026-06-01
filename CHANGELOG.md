# Changelog

All notable changes to this project are documented here.
The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Planned
- Schema-aware request body generation
- Boundary cases for constrained parameters
- Optional, key-gated LLM enhancement mode

## [0.1.0] - 2026-06-01

### Added
- `atg list` — enumerate operations in an OpenAPI 3 spec (JSON or YAML)
- `atg generate` — Playwright or Vitest test skeletons for every operation
- Positive case per operation; negative cases for required params and required body
- `--format` (playwright | vitest) and `--out <file>` options
- Library API (`parseSpec`, `extractOperations`, `deriveCases`, `renderSuite`)
- Unit tests for the full pipeline and GitHub Actions CI

[Unreleased]: https://github.com/fkhb90/ai-testcase-generator/compare/v0.1.0...HEAD
[0.1.0]: https://github.com/fkhb90/ai-testcase-generator/releases/tag/v0.1.0
