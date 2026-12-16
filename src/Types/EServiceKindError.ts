// A `const` object plus a union type replaces the old `const enum`, which is
// not erasable TypeScript syntax.
export const EServiceKindError = {
  RATE_LIMIT: "RATE_LIMITED",
  NOT_FOUND: "NOT_FOUND",
  UPSTREAM: "UPSTREAM",
  UNAUTHORIZED: "UNAUTHORIZED",
} as const;

export type EServiceKindError =
  typeof EServiceKindError[keyof typeof EServiceKindError];
