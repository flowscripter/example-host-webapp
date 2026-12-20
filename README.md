# example-host-webapp

[![version](https://raw.githubusercontent.com/flowscripter/example-host-webapp/badges/version.svg)](https://github.com/flowscripter/example-host-webapp/releases)
[![build](https://github.com/flowscripter/example-host-webapp/actions/workflows/release-bun-webapp.yml/badge.svg?branch=main)](https://github.com/flowscripter/example-host-webapp/actions/workflows/release-bun-webapp.yml?query=branch%3Amain+is%3Asuccess)
[![coverage](https://raw.githubusercontent.com/flowscripter/example-host-webapp/badges/coverage.svg)](https://github.com/flowscripter/example-host-webapp/blob/badges/coverage.md)
[![docs](https://raw.githubusercontent.com/flowscripter/example-host-webapp/badges/docs.svg)](https://flowscripter.github.io/example-host-webapp/index.html)
[![license](https://raw.githubusercontent.com/flowscripter/example-host-webapp/badges/license.svg)](https://github.com/flowscripter/example-host-webapp/blob/main/LICENSE)

> Example browser host webapp for
> [dynamic-plugin-framework](https://github.com/flowscripter/dynamic-plugin-framework)
> plugins

The page loads two fixture plugins by URL and shows that:

- an error thrown by a plugin is an `instanceof` the host's own [`PermanentIOError`](https://flowscripter.github.io/pluggable-io-framework-api/classes/PermanentIOError.html)
- a plugin which needs a version of a shared module that the host doesn't provide is rejected

## Hosted Webapp Demo

Go to: https://flowscripter.github.io/example-host-webapp/

## Sharing Modules With Plugins

**The host must import a shared package through the same import map specifier as its plugins.** A class such as [`PermanentIOError`](https://flowscripter.github.io/pluggable-io-framework-api/classes/PermanentIOError.html) has one identity only if the host and every plugin get it from the same module URL. A host that bundles its own copy has a second class, and `instanceof` is false for errors thrown by plugins.

To follow the rule for `@flowscripter/pluggable-io-framework-api`:

1. `build.ts` builds the package once, as `dist/shared/pluggable-io-framework-api.js`.
2. `html/index.html` maps the specifier to that file, before any module script:

   ```html
   <script type="importmap">
     {
       "imports": {
         "@flowscripter/pluggable-io-framework-api": "./shared/pluggable-io-framework-api.js"
       }
     }
   </script>
   ```

3. The host bundle and the plugins are built with the package as `external`, so both keep the bare import.
4. `src/main.ts` calls [`describeSharedModules`](https://flowscripter.github.io/dynamic-plugin-framework/functions/describeSharedModules.html) with the version of the package. A plugin declares the range it needs in `sharedModules`, and the framework rejects it if the version is outside that range.

The following diagram shows how the modules are loaded:

```mermaid
flowchart LR
    page[index.html import map] --> host[main.js]
    host -->|import by URL| plugin[plugins/example-plugin.js]
    host -->|bare specifier| api[shared/pluggable-io-framework-api.js]
    plugin -->|bare specifier| api
```

## Development

Install dependencies:

`bun install`

Test:

`bun test`

Bundle:

`bun run build`

Serve the bundled webapp at http://127.0.0.1:4173:

`bun run serve`

Format:

`bunx oxfmt`

Lint:

`bunx oxlint src/ tests/`

## Browser Tests

Playwright tests run the bundled webapp in Chromium and Firefox. Install the browsers once:

`bunx playwright install chromium firefox`

Then bundle and test:

`bun run test:browser`

## Functional Tests

Refer to [functional_tests/README.md](functional_tests/README.md)

## Design Records

- [Architecture decision records](design/adr/) for decisions specific to this repo
- [Change specs and plans](design/changes/) from the agentic development workflow

## License

MIT © Flowscripter
