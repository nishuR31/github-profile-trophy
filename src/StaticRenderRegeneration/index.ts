import { CacheManager } from "./cache_manager.ts";
import type { StaticRegenerationOptions } from "./types.ts";
import { getUrl, hashString, readCache } from "./utils.ts";

/**
 * Only the SVG card is cached on disk. It is the expensive response (GitHub API
 * calls plus rendering) and its body depends only on the URL.
 *
 * HTML pages are deliberately never cached: they are cheap to render, their
 * content can depend on the request's origin, and caching them previously let
 * an HTML page be replayed with the SVG route's `Content-Type`, which browsers
 * then failed to parse.
 */
// Bump whenever card rendering changes (theme, sprites, layout). It is folded
// into the cache key so a deploy never serves cards rendered by older code —
// which is exactly how one URL (e.g. column=10) could show stale items while
// others looked correct.
// Increment whenever card rendering changes: cached SVG bypasses the renderer.
const CACHE_VERSION = "3";

function isSvg(contentType: string | null): boolean {
  return contentType?.toLowerCase().includes("image/svg+xml") ?? false;
}

export async function staticRenderRegeneration(
  request: Request,
  options: StaticRegenerationOptions,
  render: (request: Request) => Promise<Response>,
) {
  // avoid TypeError: Invalid URL at deno:core
  const url = getUrl(request);

  // if more conditions are added, make sure to create a variable to skipCache
  if (url.pathname === "/favicon.ico") {
    return await render(request);
  }

  const cacheFile = await hashString(
    CACHE_VERSION + url.pathname + (url.search ?? ""),
  );
  const cacheManager = new CacheManager(options.revalidate ?? 0, cacheFile);
  if (cacheManager.isCacheValid) {
    const cache = readCache(cacheManager.cacheFilePath);
    // Require a sidecar proving this entry is an SVG. Entries written before
    // the sidecar existed (or by the old HTML-caching bug) are ignored and
    // overwritten, so a bad entry can never be replayed with the wrong type.
    const meta = cacheManager.readMeta();
    if (cache !== null && meta?.contentType && isSvg(meta.contentType)) {
      const headers = new Headers(options.headers ?? {});
      headers.set("Content-Type", meta.contentType);
      if (meta.cacheControl) headers.set("Cache-Control", meta.cacheControl);

      return new Response(new Uint8Array(cache), { headers });
    }
  }

  const response = await render(request);

  const shouldCache = response.status >= 200 && response.status < 300 &&
    isSvg(response.headers.get("content-type"));
  if (shouldCache) {
    void cacheManager.save(response);
  }

  return response;
}
