import type { Plugin } from "@flowscripter/dynamic-plugin-framework";
import examplePlugin from "./example-plugin.ts";

const plugin: Plugin = {
  ...examplePlugin,
  sharedModules: { "@flowscripter/pluggable-io-framework-api": ">=999.0.0" },
};

export default plugin;
