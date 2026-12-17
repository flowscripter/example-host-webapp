import {
  DefaultPluginManager,
  UrlListPluginRepository,
} from "@flowscripter/dynamic-plugin-framework";
import { PermanentIOError } from "@flowscripter/pluggable-io-framework-api";
import { EXAMPLE_READER_EXTENSION_POINT } from "./ExampleReader.ts";
import type ExampleReader from "./ExampleReader.ts";

/**
 * Loads the plugin at the URL and instantiates the reader it provides.
 *
 * @throws if the plugin can't be loaded or needs a shared module version which the host doesn't provide.
 */
export async function loadReader(pluginUrl: string): Promise<ExampleReader> {
  const pluginManager = new DefaultPluginManager([
    new UrlListPluginRepository(
      new Set([{ url: pluginUrl, extensionPoints: [EXAMPLE_READER_EXTENSION_POINT] }]),
    ),
  ]);
  await pluginManager.registerExtensions(EXAMPLE_READER_EXTENSION_POINT);
  const [extension] = await pluginManager.getRegisteredExtensions(EXAMPLE_READER_EXTENSION_POINT);
  return (await pluginManager.instantiate(extension!.extensionHandle)) as ExampleReader;
}

/**
 * Reads from the location and describes the outcome, recognising the error class by `instanceof`.
 */
export async function describeRead(reader: ExampleReader, location: string): Promise<string> {
  try {
    return `read: ${await reader.read(location)}`;
  } catch (err) {
    return err instanceof PermanentIOError
      ? `instanceof PermanentIOError: ${err.message}`
      : `not an instance of PermanentIOError: ${err}`;
  }
}

/**
 * Loads the plugin at the URL and describes whether it was accepted.
 */
export async function describeLoad(pluginUrl: string): Promise<string> {
  try {
    await loadReader(pluginUrl);
    return "loaded";
  } catch (err) {
    return `rejected: ${(err as Error).message}`;
  }
}
