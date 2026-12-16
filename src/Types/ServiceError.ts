import { EServiceKindError } from "./EServiceKindError.ts";

export class ServiceError extends Error {
  readonly kind: EServiceKindError;

  constructor(message: string, kind: EServiceKindError) {
    super(message);
    this.message = message;
    this.name = "ServiceError";
    this.kind = kind;
    // Keep `cause` for callers that already read it.
    this.cause = kind;
  }

  get code(): number {
    if (this.kind === EServiceKindError.RATE_LIMIT) {
      return 419;
    }
    if (this.kind === EServiceKindError.NOT_FOUND) {
      return 404;
    }
    if (
      this.kind === EServiceKindError.UPSTREAM ||
      this.kind === EServiceKindError.UNAUTHORIZED
    ) {
      // A bad or missing token is a server misconfiguration, not a bad request
      // from the visitor, so it must not read as a user error.
      return 502;
    }
    return 400;
  }
}
