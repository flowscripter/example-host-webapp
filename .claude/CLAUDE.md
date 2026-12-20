# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

Example browser host for `@flowscripter/dynamic-plugin-framework` plugins. It shares `@flowscripter/pluggable-io-framework-api` with them through an import map. Created from `template-bun-webapp`.

## Commands

```bash
# Install
bun install

# Test
bun test

# Bundle into dist/
bun run build

# Serve dist/ at http://127.0.0.1:4173
bun run serve

# Bundle, then run the Playwright tests in Chromium and Firefox
bun run test:browser

# Type check
bunx tsc --noEmit

# Lint and format
bunx oxlint src/ tests/
bunx oxfmt
```

Functional tests use Python Behave + Selenium (geckodriver) against the bundled webapp -- see `functional_tests/README.md`.

## Architecture

- `html/index.html` -- the page, with the import map; `build.ts` copies it unchanged
- `src/main.ts` -- browser bootstrap: calls `describeSharedModules`, loads both plugins and writes to the `<output>` elements `#read-result` and `#range-result`
- `src/host.ts` -- loads a plugin with `DefaultPluginManager` and `UrlListPluginRepository`, and describes the outcome
- `src/ExampleReader.ts` -- extension point and interface shared by the host and the plugins
- `src/plugins/` -- fixture plugins, each built to `dist/plugins/<name>.js`
- `build.ts` -- separate `Bun.build` calls for the API package, the host and the plugins, with fixed names
- `serve.ts` -- static server for `dist/`, also used by Playwright
- `tests/host_test.ts` -- unit tests for `src/host.ts` under Bun
- `tests/browser/*.pw.ts` -- Playwright tests; `bun test` doesn't collect this suffix

### Rules

- Never bundle `@flowscripter/pluggable-io-framework-api` into the host or a plugin: keep it `external`, or `instanceof` fails across the boundary.
- A new shared module needs a build step, an import map entry and a `describeSharedModules` version.
- Keep URLs relative to the page, because GitHub Pages serves the site under `/example-host-webapp/`.
- `build.ts` shims `node:os` until a dynamic-plugin-framework release bundles for the browser (flowscripter/dynamic-plugin-framework#167). See `design/adr/0001-fixed-name-shared-modules.md`.

## CI/CD

GitHub Actions:

- PR validation: `validate-bun-webapp-pr.yml`
- Browser tests: the shared test actions run `test:browser` on the Linux x64 runner because `package.json` defines it
- Release builds: `release-bun-webapp.yml`
- Daily dependency check: `check-bun-dependencies.yml`

## Badges and Coverage

README badges (version, coverage, docs, license) are SVGs served from this repo's orphan `badges` branch, written on each release by the shared `release-bun-webapp.yml`; build uses GitHub's workflow badge. The coverage gate uses the org default thresholds (no `with:` block in `validate-bun-webapp-pr.yml`), so keep line coverage at or above 80%.

## API Doc Links

The shared check gates PRs on README symbols linking to their API docs. This webapp publishes no typedoc, so only dependency symbols (`@flowscripter/*`) get links. Fix them with `python3 -I ~/projects/flowscripter/.github/actions/api-doc-links/api_doc_links.py --fix` from the repo root.
