import { describeSharedModules } from "@flowscripter/dynamic-plugin-framework";
import { describeLoad, describeRead, loadReader } from "./host.ts";

// Replaced by build.ts with the version of the module it writes to dist/shared/
declare const PLUGGABLE_IO_FRAMEWORK_API_VERSION: string;

function show(id: string, text: string) {
  (document.getElementById(id) as HTMLOutputElement).value = text;
}

function pluginUrl(name: string): string {
  return new URL(`plugins/${name}.js`, document.baseURI).href;
}

describeSharedModules({
  "@flowscripter/pluggable-io-framework-api": PLUGGABLE_IO_FRAMEWORK_API_VERSION,
});

try {
  const reader = await loadReader(pluginUrl("example-plugin"));
  show("read-result", await describeRead(reader, "example.txt"));
} catch (err) {
  show("read-result", `failed: ${(err as Error).message}`);
}
show("range-result", await describeLoad(pluginUrl("unsatisfied-range-plugin")));
