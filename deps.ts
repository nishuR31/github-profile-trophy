import { CONSTANTS } from "./src/utils.ts";
import { getEnv } from "./src/runtime/env.ts";

/**
 * A tiny POST helper that replaces the Deno-only `soxa` client.
 *
 * Keeping the same `{ data }` return shape means `requestGithubData` and the
 * tests that stub `soxa.post` did not need to change their contract.
 */
export type HttpRequestOptions = {
  data?: unknown;
  headers?: Record<string, string>;
};

export type HttpResponse<T = unknown> = {
  data: T;
  /** HTTP status of the upstream response (undefined for legacy test stubs). */
  status?: number;
};

class HttpClient {
  private readonly baseURL: string;

  constructor(baseURL: string) {
    this.baseURL = baseURL;
  }

  async post<T = unknown>(
    path: string,
    _query?: Record<string, unknown>,
    options: HttpRequestOptions = {},
  ): Promise<HttpResponse<T>> {
    const url = path ? `${this.baseURL}${path}` : this.baseURL;
    // Never send an `Authorization: bearer undefined` header; GitHub treats it
    // as a bad credential and rejects requests that would otherwise succeed.
    const headers: Record<string, string> = {
      "Content-Type": "application/json",
    };
    for (const [name, value] of Object.entries(options.headers ?? {})) {
      if (typeof value === "string" && value.trim().length > 0) {
        headers[name] = value;
      }
    }

    const response = await fetch(url, {
      method: "POST",
      headers,
      body: JSON.stringify(options.data ?? {}),
    });

    // GitHub reports rate limits and bad tokens with a non-2xx status and a
    // `{ message }` body. Surfacing the status lets request.ts classify those
    // instead of falling through to a misleading "user not found".
    let body: T;
    try {
      body = await response.json() as T;
    } catch {
      body = {} as T;
    }

    return { data: body, status: response.status };
  }
}

const baseURL = getEnv("GITHUB_API") || CONSTANTS.DEFAULT_GITHUB_API;

const soxa = new HttpClient(baseURL);

export { soxa };
