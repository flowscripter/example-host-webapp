# 0001: Build Shared Modules as Fixed-Name Files

- **Status:** Accepted
- **Date:** 2026-12-16

## Context

The host and its plugins must use one copy of `@flowscripter/pluggable-io-framework-api`, or `instanceof PermanentIOError` fails for errors a plugin throws. In a browser they share it through the page's import map, which needs a known URL for the module. The template built the page with Bun's HTML bundler from `html/index.html`.

`@flowscripter/dynamic-plugin-framework` 2.4.0 default-imports `node:os`, which Bun's browser polyfill doesn't provide, so it can't be bundled for the browser as it is (flowscripter/dynamic-plugin-framework#167).

## Decision

- `build.ts` builds the API package, the host and the fixture plugins separately, with fixed file names. `html/index.html` is copied as it is.
- The host and the plugins are built with the API package as `external`.
- The API version given to `describeSharedModules` is read from the installed package at build time.
- `build.ts` replaces `node:os` with a small shim. Remove it once a framework release bundles without it.

## Consequences

- The import map can be written by hand, with URLs relative to the page, so the site also works under the GitHub Pages path.
- Every module that a plugin imports by value needs a build step, an import map entry and a `describeSharedModules` version.
- `bun html/index.html` can't serve the page. `bun run build` followed by `bun run serve` does.
- File names have no content hash, so a browser can use a cached file until it revalidates.
