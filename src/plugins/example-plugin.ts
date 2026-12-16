import type { Plugin } from "@flowscripter/dynamic-plugin-framework";
import { PermanentIOError } from "@flowscripter/pluggable-io-framework-api";
import { EXAMPLE_READER_EXTENSION_POINT } from "../ExampleReader.ts";
import type ExampleReader from "../ExampleReader.ts";

const reader: ExampleReader = {
  async read(location) {
    throw new PermanentIOError(`${location} not found`);
  },
};

const plugin: Plugin = {
  extensionDescriptors: [
    { extensionPoint: EXAMPLE_READER_EXTENSION_POINT, factory: { create: async () => reader } },
  ],
  sharedModules: { "@flowscripter/pluggable-io-framework-api": "^3.0.0" },
};

export default plugin;
