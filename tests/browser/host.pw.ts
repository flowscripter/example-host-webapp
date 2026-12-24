import { expect, test } from "@playwright/test";

const API = "@flowscripter/pluggable-io-framework-api";

test("plugin error is an instance of the host's PermanentIOError", async ({ page }) => {
  await page.goto("/");

  await expect(page.locator("#read-result")).toHaveText(
    "instanceof PermanentIOError: example.txt not found",
  );
});

test("error thrown by the plugin is an instance of the import map's PermanentIOError", async ({
  page,
}) => {
  await page.goto("/");

  const isPermanentIOError = await page.evaluate(async (api) => {
    const { PermanentIOError } = await import(api);
    const { default: plugin } = await import(
      new URL("plugins/example-plugin.js", document.baseURI).href
    );
    const reader = await plugin.extensionDescriptors[0].factory.create();
    return reader.read("example.txt").then(
      () => false,
      (err: unknown) => err instanceof PermanentIOError,
    );
  }, API);

  expect(isPermanentIOError).toBe(true);
});

test("host and plugins import the API through the import map specifier", async ({
  page,
  request,
}) => {
  const apiRequests: string[] = [];
  page.on("request", (r) => {
    if (r.url().endsWith("/shared/pluggable-io-framework-api.js")) apiRequests.push(r.url());
  });
  await page.goto("/");
  await expect(page.locator("#range-result")).toContainText("rejected");

  expect(apiRequests).toHaveLength(1);
  for (const script of ["main.js", "plugins/example-plugin.js"]) {
    const source = await (await request.get(`/${script}`)).text();
    expect(source).toMatch(new RegExp(`from\\s*"${API}"`));
    // dynamic-plugin-framework's own error classes are bundled into the host; only the API's must not be
    expect(source).not.toMatch(/name\s*=\s*"(Permanent|Transient)IOError"/);
  }
});

test("plugin with an unsatisfied sharedModules range is rejected", async ({ page }) => {
  await page.goto("/");

  await expect(page.locator("#range-result")).toHaveText(
    /^rejected: .*requires '@flowscripter\/pluggable-io-framework-api' >=999\.0\.0 but host provides \d+\.\d+\.\d+$/,
  );
});
