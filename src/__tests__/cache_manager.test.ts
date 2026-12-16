import { assertEquals, test } from "../../test_deps.ts";
import { CacheManager } from "../StaticRenderRegeneration/cache_manager.ts";
import { staticRenderRegeneration } from "../StaticRenderRegeneration/index.ts";
import { hashString, readCache } from "../StaticRenderRegeneration/utils.ts";

test("hashString is stable and hex encoded", async () => {
  const a = await hashString("/?username=a");
  const b = await hashString("/?username=a");
  const c = await hashString("/?username=b");
  assertEquals(a, b);
  assertEquals(a === c, false);
  assertEquals(a.length, 64);
  assertEquals(/^[0-9a-f]+$/.test(a), true);
});

test("readCache returns null for a missing file", () => {
  assertEquals(readCache("/tmp/definitely-not-a-real-cache-file-xyz"), null);
});

test("CacheManager reports no valid cache without a file", () => {
  const manager = new CacheManager(1000, "does-not-exist");
  assertEquals(manager.cacheFileExists, false);
  assertEquals(manager.isCacheValid, false);
});

test("CacheManager treats a zero revalidate time as always stale", () => {
  // revalidate=0 must not serve a cache forever; it means "never valid".
  const manager = new CacheManager(0, "does-not-exist");
  assertEquals(manager.isCacheValid, false);
});

const svgHeaders = new Headers({ "Content-Type": "image/svg+xml" });

test("SSR never serves cached HTML under the SVG content type", async () => {
  // Regression: every cache hit used to be replied to with the SVG route's
  // headers, so a cached HTML page was served as image/svg+xml and the browser
  // failed to parse it as XML.
  let renderCalls = 0;
  const render = () => {
    renderCalls++;
    return Promise.resolve(
      new Response("<!DOCTYPE html><html><head></head></html>", {
        headers: { "Content-Type": "text/html; charset=utf-8" },
      }),
    );
  };

  const options = { revalidate: 60_000, headers: svgHeaders };
  for (let i = 0; i < 3; i++) {
    const response = await staticRenderRegeneration(
      new Request(`http://example.test/?attempt=${i}`),
      options,
      render,
    );
    assertEquals(
      response.headers.get("content-type"),
      "text/html; charset=utf-8",
    );
  }

  assertEquals(renderCalls, 3, "HTML routes must not be served from cache");
});

test("SSR serves the cached SVG with the SVG content type", async () => {
  const url = new Request(
    `http://example.test/?username=cache-svg-${Date.now()}`,
  );
  const svg = '<svg xmlns="http://www.w3.org/2000/svg"></svg>';

  let renderCalls = 0;
  const render = () => {
    renderCalls++;
    return Promise.resolve(new Response(svg, { headers: svgHeaders }));
  };

  const options = { revalidate: 60_000, headers: svgHeaders };
  await staticRenderRegeneration(url, options, render);
  // Give the fire-and-forget cache write a moment to finish.
  await new Promise((resolve) => setTimeout(resolve, 50));
  const second = await staticRenderRegeneration(url, options, render);

  assertEquals(renderCalls, 1, "the second request should hit the cache");
  assertEquals(second.headers.get("content-type"), "image/svg+xml");
  assertEquals(await second.text(), svg);
});
