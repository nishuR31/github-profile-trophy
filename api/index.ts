import "../src/runtime/load_env.ts";

import { Card } from "../src/card.ts";
import { CONSTANTS, parseParams } from "../src/utils.ts";
import { COLORS, type Theme } from "../src/theme.ts";
import { staticRenderRegeneration } from "../src/StaticRenderRegeneration/index.ts";
import { GithubRepositoryService } from "../src/Repository/GithubRepository.ts";
import { GithubApiService } from "../src/Services/GithubApiService.ts";
import { ServiceError } from "../src/Types/index.ts";
import { renderHomePage } from "../src/pages/Home.ts";
import { renderServiceErrorPage } from "../src/pages/ErrorContent.ts";
import { cacheProvider } from "../src/config/cache.ts";
import type { UserInfo } from "../src/user_info.ts";

const serviceProvider = new GithubApiService();
const client = new GithubRepositoryService(serviceProvider).repository;

// Build cache control header with optimized caching strategy
const cacheControlHeader = [
  "public",
  `max-age=${CONSTANTS.CACHE_MAX_AGE}`,
  `s-maxage=${CONSTANTS.CDN_CACHE_MAX_AGE}`,
  `stale-while-revalidate=${CONSTANTS.STALE_WHILE_REVALIDATE}`,
].join(", ");

const defaultHeaders = new Headers(
  {
    "Content-Type": "image/svg+xml",
    "Cache-Control": cacheControlHeader,
    "X-Content-Type-Options": "nosniff",
  },
);

// HTML pages carry their own cache policy. A rate limit or bad token should be
// visible immediately, while the home page can sit in a browser cache briefly.
const htmlCacheHeader = "public, max-age=300";
const errorCacheHeader = "no-store";

function getRequestUrl(req: Request): URL {
  try {
    return new URL(req.url);
  } catch {
    return new URL("http://localhost/");
  }
}

function htmlResponse(body: string, status: number): Response {
  return new Response(body, {
    status,
    headers: new Headers({
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": status >= 400 ? errorCacheHeader : htmlCacheHeader,
      "X-Content-Type-Options": "nosniff",
      "Referrer-Policy": "strict-origin-when-cross-origin",
    }),
  });
}

export default (request: Request) =>
  staticRenderRegeneration(request, {
    revalidate: CONSTANTS.REVALIDATE_TIME,
    headers: defaultHeaders,
  }, function (req: Request) {
    return app(req);
  });

async function app(req: Request): Promise<Response> {
  const url = getRequestUrl(req);
  if (url.pathname === "/healthz" || url.pathname.endsWith("/healthz")) {
    return new Response("ok", {
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "Cache-Control": "no-store",
      },
    });
  }

  const params = parseParams(req);
  const rawUsername = params.get("username");
  // GitHub logins are short; cap before the value reaches the API or cache key.
  const username = rawUsername === null ? null : rawUsername.slice(0, 64);
  const row = params.getNumberValue("row", CONSTANTS.DEFAULT_MAX_ROW);
  const column = params.getNumberValue("column", CONSTANTS.DEFAULT_MAX_COLUMN);
  const themeParam: string = params.getStringValue(
    "theme",
    CONSTANTS.DEFAULT_THEME,
  );
  if (username === null) {
    // No username: show the generator, not an error. The base URL is built from
    // the request so a self-hosted deployment previews its own images.
    return htmlResponse(renderHomePage(url.origin, url.searchParams), 200);
  }

  // Only one theme ships; unknown values (old links included) use it.
  const theme: Theme = COLORS[themeParam] ?? COLORS.minecraft;
  const marginWidth = params.getNumberValue(
    "margin-w",
    CONSTANTS.DEFAULT_MARGIN_W,
  );
  const paddingHeight = params.getNumberValue(
    "margin-h",
    CONSTANTS.DEFAULT_MARGIN_H,
  );
  const noBackground = params.getBooleanValue(
    "no-bg",
    CONSTANTS.DEFAULT_NO_BACKGROUND,
  );
  const noFrame = params.getBooleanValue(
    "no-frame",
    CONSTANTS.DEFAULT_NO_FRAME,
  );
  // Bound user lists: the filter only needs the trophy names and ranks, and a
  // megabyte of query string should not become a megabyte of work.
  const listFrom = (key: string): Array<string> =>
    params.getAll(key)
      .flatMap((value) => value.split(","))
      .map((value) => value.trim().slice(0, 64))
      .filter(Boolean)
      .slice(0, 50);
  const titles = listFrom("title");
  const ranks = listFrom("rank");

  const userKeyCache = ["v1", username].join("-");
  const userInfoCached = await cacheProvider.get(userKeyCache) || "{}";
  let userInfo: UserInfo | null = null;
  try {
    const parsed: unknown = JSON.parse(userInfoCached);
    if (parsed && typeof parsed === "object" && Object.keys(parsed).length) {
      userInfo = parsed as UserInfo;
    }
  } catch {
    // A corrupt cache entry must not turn one request into a 500.
    userInfo = null;
  }

  if (userInfo === null) {
    const userResponseInfo = await client.requestUserInfo(username);
    if (userResponseInfo instanceof ServiceError) {
      return htmlResponse(
        renderServiceErrorPage(userResponseInfo),
        userResponseInfo.code,
      );
    }
    userInfo = userResponseInfo;
    await cacheProvider.set(userKeyCache, JSON.stringify(userInfo));
  }
  // Success Response
  return new Response(
    new Card(
      titles,
      ranks,
      column,
      row,
      CONSTANTS.DEFAULT_PANEL_SIZE,
      marginWidth,
      paddingHeight,
      noBackground,
      noFrame,
    ).render(userInfo, theme),
    {
      headers: defaultHeaders,
    },
  );
}
