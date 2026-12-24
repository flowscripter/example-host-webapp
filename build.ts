import { rm } from "node:fs/promises";
import type { BunPlugin } from "bun";

const API = "@flowscripter/pluggable-io-framework-api";
const { version } = await Bun.file(`node_modules/${API}/package.json`).json();

// dynamic-plugin-framework imports node:os, and Bun's browser polyfill has no homedir; the shim covers default and namespace imports
const nodeOsShim: BunPlugin = {
  name: "node-os-shim",
  setup(build) {
    build.onResolve({ filter: /^node:os$/ }, () => ({
      path: "node:os",
      namespace: "node-os-shim",
    }));
    build.onLoad({ filter: /.*/, namespace: "node-os-shim" }, () => ({
      contents: `export const homedir = () => "/"; export default { homedir };`,
      loader: "js",
    }));
  },
};

await rm("dist", { recursive: true, force: true });

await Bun.build({
  entrypoints: [Bun.fileURLToPath(import.meta.resolve(API))],
  outdir: "dist/shared",
  naming: "pluggable-io-framework-api.js",
  target: "browser",
  minify: true,
});

await Bun.build({
  entrypoints: ["src/main.ts"],
  outdir: "dist",
  target: "browser",
  external: [API],
  define: { PLUGGABLE_IO_FRAMEWORK_API_VERSION: JSON.stringify(version) },
  plugins: [nodeOsShim],
  minify: true,
});

await Bun.build({
  entrypoints: ["src/plugins/example-plugin.ts", "src/plugins/unsatisfied-range-plugin.ts"],
  outdir: "dist/plugins",
  target: "browser",
  external: [API],
  minify: true,
});

await Bun.write("dist/index.html", Bun.file("html/index.html"));
