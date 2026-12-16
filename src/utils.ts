export class CustomURLSearchParams extends URLSearchParams {
  getStringValue(key: string, defaultValue: string): string {
    if (super.has(key)) {
      const param = super.get(key);
      if (param !== null) {
        return param.toString();
      }
    }
    return defaultValue.toString();
  }
  getNumberValue(key: string, defaultValue: number): number {
    if (super.has(key)) {
      const param = super.get(key);
      if (param !== null) {
        const parsedValue = parseInt(param);
        if (isNaN(parsedValue)) {
          return defaultValue;
        }
        return parsedValue;
      }
    }
    return defaultValue;
  }
  getBooleanValue(key: string, defaultValue: boolean): boolean {
    if (super.has(key)) {
      const param = super.get(key);
      return param !== null && param.toString() === "true";
    }
    return defaultValue;
  }
}

export function parseParams(req: Request): CustomURLSearchParams {
  const url = req.url;
  const queryStart = url.indexOf("?");
  if (queryStart === -1) {
    return new CustomURLSearchParams();
  }
  // Split on the first "?" only: a value may itself contain "?" and a fragment
  // ("#...") is not part of the query string.
  const hashStart = url.indexOf("#", queryStart);
  const query = hashStart === -1
    ? url.slice(queryStart + 1)
    : url.slice(queryStart + 1, hashStart);
  return new CustomURLSearchParams(query);
}

export function abridgeScore(score: number): string {
  if (Math.abs(score) < 1) {
    return "0pt";
  }
  if (Math.abs(score) > 999) {
    return (Math.sign(score) * (Math.abs(score) / 1000)).toFixed(1) + "kpt";
  }
  return (Math.sign(score) * Math.abs(score)).toString() + "pt";
}

const HOUR_IN_MILLISECONDS = 60 * 60 * 1000;

export const CONSTANTS = {
  CACHE_MAX_AGE: 18800,
  CDN_CACHE_MAX_AGE: 28800, // 8 hours for CDN edge cache
  STALE_WHILE_REVALIDATE: 86400, // 24 hours - serve stale while revalidating
  DEFAULT_PANEL_SIZE: 110,
  DEFAULT_MAX_COLUMN: 8,
  DEFAULT_MAX_ROW: 3,
  // Upper bounds for query-string controlled sizing. A single request must not
  // be able to allocate an unbounded SVG (column=100000 used to ask for an
  // 11,000,000px image).
  MAX_COLUMN: 64,
  MAX_ROW: 64,
  DEFAULT_MARGIN_W: 0,
  DEFAULT_MARGIN_H: 0,
  DEFAULT_NO_BACKGROUND: false,
  DEFAULT_NO_FRAME: false,
  DEFAULT_GITHUB_API: "https://api.github.com/graphql",
  DEFAULT_GITHUB_RETRY_DELAY: 500,
  // The theme used when the request does not name one (and the card preview).
  DEFAULT_THEME: "minecraft",
  REVALIDATE_TIME: HOUR_IN_MILLISECONDS * 6,
  REDIS_TTL: HOUR_IN_MILLISECONDS * 4,
};

// A `const` object plus a derived union type replaces the old `enum`. Enums are
// not erasable TypeScript syntax, so Node's built-in type stripping (as well as
// `deno check` against the runtime APIs) rejects them.
export const RANK = {
  SECRET: "SECRET",
  SSS: "SSS",
  SS: "SS",
  S: "S",
  AAA: "AAA",
  AA: "AA",
  A: "A",
  B: "B",
  C: "C",
  UNKNOWN: "?",
} as const;

export type RANK = typeof RANK[keyof typeof RANK];

export const RANK_ORDER: RANK[] = Object.values(RANK);
