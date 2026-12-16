import { EServiceKindError, ServiceError } from "../Types/index.ts";
import { renderErrorPage } from "./Error.ts";

/**
 * Error-page content, keyed by failure kind.
 *
 * Keeping the copy here (rather than in the request handler) makes it easy to
 * review tone and wording in one place, and lets the handler stay about HTTP.
 */
type PageContent = {
  status: number;
  title: string;
  summary: string;
  steps: string[];
  tone: "neutral" | "warn" | "danger" | "ok";
  extra?: string;
};

const CONTENT: Record<EServiceKindError, PageContent> = {
  [EServiceKindError.RATE_LIMIT]: {
    status: 419,
    title: "GitHub is rate limiting this server",
    summary:
      "GitHub temporarily stopped accepting requests from this trophy server, so no data could be fetched. This clears up on its own.",
    steps: [
      "Wait a few minutes, then reload this page.",
      "If you run your own deployment, add a <code>GITHUB_TOKEN1</code> environment variable to raise the rate limit.",
      "Or self-host from the README to get a private instance with its own limits.",
    ],
    tone: "warn",
    extra:
      '<p class="hint">This is a limit on the server, not on your GitHub account.</p>',
  },
  [EServiceKindError.UNAUTHORIZED]: {
    status: 502,
    title: "This server's GitHub token was rejected",
    summary:
      "GitHub refused the access token this deployment uses, so it cannot read any profile data. Nothing is wrong with the username.",
    steps: [
      "Use a different trophy endpoint from the README's load-balancing list.",
      "If you host this yourself, replace <code>GITHUB_TOKEN1</code> with a valid token and redeploy.",
    ],
    tone: "danger",
    extra:
      '<p class="hint">A missing or expired token produces this page; a token is not passed through the URL.</p>',
  },
  [EServiceKindError.UPSTREAM]: {
    status: 502,
    title: "GitHub returned an unexpected response",
    summary:
      "The trophy server reached GitHub, but the reply could not be understood. This is usually brief.",
    steps: [
      "Reload the page in a moment.",
      "If it keeps happening, try another endpoint from the README.",
    ],
    tone: "warn",
  },
  [EServiceKindError.NOT_FOUND]: {
    status: 404,
    title: "That GitHub user was not found",
    summary:
      "No public GitHub profile matches this username. Check the spelling, or make sure the account is not private or renamed.",
    steps: [
      "Compare the username with the one in your profile URL.",
      "Check that the spelling matches exactly; usernames are case-insensitive but otherwise must be identical.",
      "Head back to the generator to try another name.",
    ],
    tone: "neutral",
    extra:
      '<p class="hint">Trophies are read from public data only, so an empty or brand-new account can still return this page.</p>',
  },
};

/** Renders the page for a service failure. */
export function renderServiceErrorPage(error: ServiceError): string {
  const content = CONTENT[error.kind] ?? CONTENT[EServiceKindError.NOT_FOUND];
  return renderErrorPage(content);
}
