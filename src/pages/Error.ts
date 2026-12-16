import type { PageTone } from "./Page.ts";
import { renderPage } from "./Page.ts";

export type ErrorPageSpec = {
  status: number;
  /** Short status phrase, e.g. "Not Found". */
  title: string;
  /** One sentence saying what happened, in the visitor's terms. */
  summary: string;
  /** Concrete next steps, rendered as a list. */
  steps: string[];
  tone: PageTone;
  /** Optional raw HTML slotted above the summary (used by the form page). */
  lead?: string;
  /** Optional raw HTML slotted after the steps. */
  extra?: string;
};

function statusLabel(status: number): string {
  if (status === 400) return "Bad request";
  if (status === 404) return "Not found";
  if (status === 419 || status === 429) return "Rate limited";
  if (status >= 500) return "Server error";
  return `${status}`;
}

/** Renders a full, standalone error or form page. */
export function renderErrorPage(spec: ErrorPageSpec): string {
  const steps = spec.steps
    .map((step) => `<li>${step}</li>`)
    .join("\n        ");

  const body = `
    <article class="glass panel">
      <p class="eyebrow"><span class="dot" aria-hidden="true"></span>${
    statusLabel(spec.status)
  } · ${spec.status}</p>
      <h1>${spec.title}</h1>
      <p class="lede">${spec.summary}</p>
      <div class="panel-body">
        ${spec.lead ?? ""}
        <h2>What you can do</h2>
        <ul>
        ${steps}
        </ul>
        ${spec.extra ?? ""}
      </div>
      <div class="actions">
        <a class="btn btn-ghost" href="/">Start over</a>
      </div>
    </article>`;

  return renderPage({
    title: `${spec.status} ${spec.title} · GitHub Profile Trophy`,
    description: spec.summary,
    body,
    tone: spec.tone,
    single: true,
  });
}
