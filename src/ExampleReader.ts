/** Extension point which the host looks up and the fixture plugins provide. */
export const EXAMPLE_READER_EXTENSION_POINT = "example-reader";

/** Extension provided by the fixture plugins. */
export default interface ExampleReader {
  read(location: string): Promise<string>;
}
