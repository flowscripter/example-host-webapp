import { describeSharedModules } from "@flowscripter/dynamic-plugin-framework";
import { PermanentIOError } from "@flowscripter/pluggable-io-framework-api";
import { beforeAll, describe, expect, test } from "bun:test";
import { describeLoad, describeRead, loadReader } from "../src/host.ts";

const examplePlugin = import.meta.resolve("../src/plugins/example-plugin.ts");
const unsatisfiedRangePlugin = import.meta.resolve("../src/plugins/unsatisfied-range-plugin.ts");

describe("Host Tests", () => {
  beforeAll(() => {
    describeSharedModules({ "@flowscripter/pluggable-io-framework-api": "3.2.1" });
  });

  test("Plugin error is a PermanentIOError", async () => {
    const reader = await loadReader(examplePlugin);

    await expect(reader.read("a.txt")).rejects.toBeInstanceOf(PermanentIOError);
    expect(await describeRead(reader, "a.txt")).toBe(
      "instanceof PermanentIOError: a.txt not found",
    );
  });

  test("Same-named error of another class is not a PermanentIOError", async () => {
    const error = new Error("a.txt not found");
    error.name = "PermanentIOError";

    expect(await describeRead({ read: () => Promise.reject(error) }, "a.txt")).toBe(
      "not an instance of PermanentIOError: PermanentIOError: a.txt not found",
    );
  });

  test("Successful read is described", async () => {
    expect(await describeRead({ read: async () => "hello" }, "a.txt")).toBe("read: hello");
  });

  test("Plugin with a satisfied range is loaded", async () => {
    expect(await describeLoad(examplePlugin)).toBe("loaded");
  });

  test("Plugin with an unsatisfied range is rejected", async () => {
    expect(await describeLoad(unsatisfiedRangePlugin)).toEndWith(
      "requires '@flowscripter/pluggable-io-framework-api' >=999.0.0 but host provides 3.2.1",
    );
  });
});
