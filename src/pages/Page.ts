// Shared HTML shell for the human-facing pages (home form and error pages).
// The SVG card route never touches this file.
//
// Design plan: a misted-glass surface over a quiet field, with a Minecraft
// grass-green accent and gold/diamond ambient glows; headings use one geometric
// face and body text uses the platform UI font so it stays crisp everywhere.

export type PageTone = "neutral" | "warn" | "danger" | "ok";

export type PageOptions = {
  /** Browser tab title. */
  title: string;
  /** Inner HTML placed inside the glass panel. */
  body: string;
  /** Meta description, also used by link previews. */
  description?: string;
  /** Colours the status dot used by error pages. */
  tone?: PageTone;
  /** Marks a one-card page so it centres vertically. */
  single?: boolean;
};

export function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

const THEME_BOOT = `<script>
  (() => {
    try {
      // A shared link can pin light/dark in ?mode=. The home page also keeps
      // its generator state in the hash, so accept mode there too.
      const query = new URLSearchParams(location.search);
      const hash = new URLSearchParams(location.hash.replace(/^#/, ""));
      const fromUrl = query.get("mode") ?? hash.get("mode");
      const saved = localStorage.getItem("gpt-theme");
      const mode = fromUrl === "light" || fromUrl === "dark" ? fromUrl : saved;
      if (mode === "light" || mode === "dark") {
        document.documentElement.dataset.theme = mode;
      }
    } catch {}
  })();
</script>`;

const STYLES = `
  /* ---- tokens ------------------------------------------------------- */
  :root {
    color-scheme: light;
    --bg: #e7ecf4;
    --bg-deep: #d9e1ec;
    --ink: #0c1524;
    --muted: #55617a;
    --line: rgba(12, 21, 36, 0.1);
    --glass: rgba(255, 255, 255, 0.58);
    --glass-strong: rgba(255, 255, 255, 0.8);
    --glass-edge: rgba(255, 255, 255, 0.92);
    --glass-shadow:
      0 1px 0 rgba(255, 255, 255, 0.7) inset,
      0 -1px 0 rgba(12, 21, 36, 0.05) inset,
      0 34px 90px -34px rgba(18, 32, 58, 0.5),
      0 2px 10px rgba(18, 32, 58, 0.06);
    --accent: #357024;
    --accent-bright: #3a7527;
    --accent-ink: #f5fff0;
    --tint: rgba(53, 112, 36, 0.1);
    --field: rgba(255, 255, 255, 0.66);
    --code-bg: rgba(10, 20, 34, 0.06);
    --ok: #157a51;
    --warn: #9a6400;
    --danger: #bb3a32;
    --glow-1: rgba(126, 200, 96, 0.45);
    --glow-2: rgba(242, 197, 61, 0.4);
    --glow-3: rgba(96, 214, 206, 0.38);
    --display: "Sora", ui-sans-serif, system-ui, sans-serif;
    --body:
      ui-sans-serif, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto,
      "Helvetica Neue", Arial, sans-serif;
    --mono:
      "JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, Consolas,
      monospace;
  }

  @media (prefers-color-scheme: dark) {
    :root:not([data-theme="light"]) {
      color-scheme: dark;
      --bg: #060a12;
      --bg-deep: #04070d;
      --ink: #e9effa;
      --muted: #9dabc2;
      --line: rgba(255, 255, 255, 0.11);
      --glass: rgba(18, 27, 44, 0.42);
      --glass-strong: rgba(22, 33, 52, 0.6);
      --glass-edge: rgba(255, 255, 255, 0.22);
      --glass-shadow:
        0 1px 0 rgba(255, 255, 255, 0.12) inset,
        0 34px 90px -30px rgba(0, 0, 0, 0.75),
        0 2px 10px rgba(0, 0, 0, 0.4);
      --accent: #7fd35c;
      --accent-bright: #9ae878;
      --accent-ink: #0c1a06;
      --tint: rgba(127, 211, 92, 0.12);
      --field: rgba(9, 15, 26, 0.55);
      --code-bg: rgba(255, 255, 255, 0.06);
      --ok: #5ad9a4;
      --warn: #f2bf6a;
      --danger: #ff8f85;
      --glow-1: rgba(88, 176, 62, 0.55);
      --glow-2: rgba(214, 170, 58, 0.42);
      --glow-3: rgba(52, 184, 176, 0.45);
    }
  }

  :root[data-theme="dark"] {
    color-scheme: dark;
    --bg: #060a12;
    --bg-deep: #04070d;
    --ink: #e9effa;
    --muted: #9dabc2;
    --line: rgba(255, 255, 255, 0.11);
    --glass: rgba(18, 27, 44, 0.42);
    --glass-strong: rgba(22, 33, 52, 0.6);
    --glass-edge: rgba(255, 255, 255, 0.22);
    --glass-shadow:
      0 1px 0 rgba(255, 255, 255, 0.12) inset,
      0 34px 90px -30px rgba(0, 0, 0, 0.75),
      0 2px 10px rgba(0, 0, 0, 0.4);
    --accent: #7fd35c;
    --accent-bright: #9ae878;
    --accent-ink: #0c1a06;
    --tint: rgba(127, 211, 92, 0.12);
    --field: rgba(9, 15, 26, 0.55);
    --code-bg: rgba(255, 255, 255, 0.06);
    --ok: #5ad9a4;
    --warn: #f2bf6a;
    --danger: #ff8f85;
    --glow-1: rgba(88, 176, 62, 0.55);
    --glow-2: rgba(214, 170, 58, 0.42);
    --glow-3: rgba(52, 184, 176, 0.45);
  }

  /* ---- base --------------------------------------------------------- */
  * { box-sizing: border-box; }
  html { -webkit-text-size-adjust: 100%; }
  body {
    margin: 0;
    min-height: 100dvh;
    background: var(--bg);
    color: var(--ink);
    font-family: var(--body);
    line-height: 1.55;
    -webkit-font-smoothing: antialiased;
  }
  /* Ambient colour field. Fixed so it never scrolls with the page. */
  body::before {
    content: "";
    position: fixed;
    inset: -20vmax;
    z-index: -1;
    pointer-events: none;
    background:
      radial-gradient(42% 40% at 22% 26%, var(--glow-1), transparent 70%),
      radial-gradient(38% 36% at 78% 22%, var(--glow-2), transparent 72%),
      radial-gradient(46% 44% at 62% 82%, var(--glow-3), transparent 74%);
    filter: saturate(120%);
    animation: drift 26s ease-in-out infinite alternate;
  }
  body::after {
    content: "";
    position: fixed;
    inset: 0;
    z-index: -1;
    pointer-events: none;
    background: radial-gradient(120% 90% at 50% 0%, transparent 40%, var(--bg-deep));
    opacity: 0.4;
  }
  @keyframes drift {
    from { transform: translate3d(-1.5%, -1%, 0) scale(1.02); }
    to { transform: translate3d(2%, 1.5%, 0) scale(1.06); }
  }
  @media (prefers-reduced-motion: reduce) {
    body::before { animation: none; }
    * { scroll-behavior: auto !important; }
  }
  a { color: var(--accent); text-underline-offset: 2px; }
  a:hover { color: var(--accent-bright); }
  :focus-visible { outline: 2px solid var(--accent); outline-offset: 3px; }

  .skip {
    position: absolute;
    left: -9999px;
    top: 0;
  }
  .skip:focus {
    left: 16px;
    top: 16px;
    z-index: 20;
    padding: 10px 16px;
    border-radius: 999px;
    background: var(--glass-strong);
    color: var(--ink);
    border: 1px solid var(--glass-edge);
  }

  /* ---- chrome ------------------------------------------------------- */
  .topbar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 16px;
    padding-block: 20px 8px;
    padding-left: max(16px, env(safe-area-inset-left, 0px));
    padding-right: max(16px, env(safe-area-inset-right, 0px));
  }
  .brand {
    display: inline-flex;
    align-items: center;
    gap: 10px;
    color: var(--ink);
    text-decoration: none;
    font-weight: 600;
    letter-spacing: -0.01em;
  }
  .brand-mark {
    display: grid;
    place-items: center;
    width: 34px;
    height: 34px;
    border-radius: 11px;
    background: var(--glass-strong);
    border: 1px solid var(--glass-edge);
    box-shadow: var(--glass-shadow);
    color: var(--accent);
  }
  .brand-mark svg { width: 18px; height: 18px; display: block; }

  .theme-toggle {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    padding: 8px 12px;
    border-radius: 999px;
    border: 1px solid var(--glass-edge);
    background: var(--glass);
    color: var(--muted);
    font: inherit;
    font-size: 13px;
    cursor: pointer;
    backdrop-filter: blur(14px) saturate(150%);
    -webkit-backdrop-filter: blur(14px) saturate(150%);
  }
  .theme-toggle:hover { color: var(--ink); }
  .theme-toggle svg { width: 15px; height: 15px; }

  /* ---- layout ------------------------------------------------------- */
  .stage {
    display: grid;
    gap: clamp(20px, 4vw, 36px);
    width: min(1080px, 100%);
    margin-inline: auto;
    padding-block: clamp(16px, 3vw, 40px) clamp(28px, 5vw, 60px);
    padding-left: max(16px, env(safe-area-inset-left, 0px));
    padding-right: max(16px, env(safe-area-inset-right, 0px));
  }
  .stage[data-tone="neutral"] { --tone: var(--muted); }
  .stage[data-tone="warn"] { --tone: var(--warn); }
  .stage[data-tone="danger"] { --tone: var(--danger); }
  .stage[data-tone="ok"] { --tone: var(--ok); }

  /* A single-card page (errors) is centred in the leftover viewport so it does
     not float at the top of an empty screen. */
  .stage[data-single="true"] {
    align-content: center;
    min-height: calc(100dvh - 190px);
  }
  .stage[data-single="true"] .glass { width: min(620px, 100%); margin-inline: auto; }

  /* One reading column: the generator, result and reference sections stack in
     order instead of competing for attention side by side. */
  .serial-page {
    display: grid;
    gap: clamp(18px, 3vw, 30px);
    width: min(960px, 100%);
    margin-inline: auto;
  }

  /* ---- the glass panel ---------------------------------------------- */
  .glass {
    position: relative;
    border-radius: 26px;
    border: 1px solid var(--glass-edge);
    background: var(--glass);
    box-shadow: var(--glass-shadow);
    backdrop-filter: blur(24px) saturate(170%);
    -webkit-backdrop-filter: blur(24px) saturate(170%);
  }
  /* A brighter sliver along the top edge sells the glass thickness. */
  .glass::before {
    content: "";
    position: absolute;
    inset: 1px 1px auto;
    height: 46%;
    border-radius: 25px 25px 40% 40%;
    background: linear-gradient(
      180deg,
      rgba(255, 255, 255, 0.28),
      transparent 80%
    );
    pointer-events: none;
    opacity: 0.8;
  }
  @media (prefers-color-scheme: dark) {
    :root:not([data-theme="light"]) .glass::before {
      background: linear-gradient(180deg, rgba(255, 255, 255, 0.09), transparent 80%);
    }
  }
  :root[data-theme="dark"] .glass::before {
    background: linear-gradient(180deg, rgba(255, 255, 255, 0.09), transparent 80%);
  }
  .panel { padding: clamp(24px, 4vw, 40px); }
  .panel > * { position: relative; }

  .eyebrow {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    margin: 0 0 14px;
    font-size: 11px;
    font-weight: 700;
    letter-spacing: 0.14em;
    text-transform: uppercase;
    color: var(--muted);
  }
  .dot {
    width: 8px;
    height: 8px;
    border-radius: 50%;
    background: var(--tone, var(--muted));
    box-shadow: 0 0 0 4px color-mix(in srgb, var(--tone, var(--muted)) 18%, transparent);
  }

  h1 {
    margin: 0 0 10px;
    font-family: var(--display);
    font-size: clamp(1.55rem, 3.2vw, 2.3rem);
    font-weight: 600;
    letter-spacing: -0.02em;
    line-height: 1.12;
    text-wrap: balance;
  }
  .lede {
    margin: 0;
    max-width: 56ch;
    color: var(--muted);
    font-size: clamp(0.98rem, 1.4vw, 1.06rem);
  }

  .panel-body { margin-top: 22px; display: grid; gap: 16px; }
  .panel-body p { margin: 0; color: var(--muted); }
  .panel-body code, .lede code, .hint code {
    font-family: var(--mono);
    font-size: 0.88em;
    padding: 0.12em 0.4em;
    border-radius: 6px;
    background: var(--code-bg);
    color: var(--ink);
    white-space: nowrap;
    box-decoration-break: clone;
    -webkit-box-decoration-break: clone;
  }
  .panel-body h2 {
    margin: 0;
    font-size: 15px;
    letter-spacing: -0.01em;
  }
  .panel-body ul {
    margin: 0;
    padding-left: 18px;
    color: var(--muted);
    display: grid;
    gap: 6px;
  }

  /* ---- controls ----------------------------------------------------- */
  .actions {
    display: flex;
    flex-wrap: wrap;
    gap: 10px;
    margin-top: 24px;
  }
  .btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    padding: 11px 18px;
    border-radius: 13px;
    border: 1px solid transparent;
    font: inherit;
    font-size: 14px;
    font-weight: 600;
    text-decoration: none;
    cursor: pointer;
    transition: transform 0.15s ease, filter 0.15s ease;
  }
  .btn:active { transform: translateY(1px); }
  .btn-primary {
    background: var(--accent);
    background-image: linear-gradient(
      180deg,
      var(--accent-bright),
      var(--accent)
    );
    color: var(--accent-ink);
    box-shadow:
      0 1px 0 rgba(255, 255, 255, 0.35) inset,
      0 10px 24px -12px color-mix(in srgb, var(--accent) 70%, transparent);
  }
  .btn-primary:hover { filter: brightness(1.06); color: var(--accent-ink); }
  .btn-ghost {
    background: var(--glass-strong);
    border-color: var(--glass-edge);
    color: var(--ink);
    box-shadow: 0 1px 0 rgba(255, 255, 255, 0.5) inset;
  }
  .btn-ghost:hover { filter: brightness(1.03); color: var(--ink); }

  /* ---- form --------------------------------------------------------- */
  .form { display: grid; gap: 14px; }
  .field { display: grid; gap: 7px; }
  .fields-row {
    display: grid;
    grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
    gap: 14px;
  }
  @media (max-width: 520px) {
    .fields-row { grid-template-columns: minmax(0, 1fr); }
  }
  label {
    font-size: 12.5px;
    font-weight: 600;
    letter-spacing: 0.01em;
    color: var(--ink);
  }
  label .opt { color: var(--muted); font-weight: 500; }
  input, select {
    width: 100%;
    min-width: 0;
    padding: 12px 14px;
    border-radius: 12px;
    border: 1px solid var(--line);
    background: var(--field);
    color: var(--ink);
    font: inherit;
    font-size: 14.5px;
    box-shadow: 0 1px 2px rgba(6, 12, 24, 0.05) inset;
  }
  input::placeholder { color: var(--muted); opacity: 0.85; }
  input:focus-visible, select:focus-visible {
    outline: 2px solid var(--accent);
    outline-offset: 1px;
    border-color: var(--accent);
  }
  select {
    appearance: none;
    background-image: linear-gradient(45deg, transparent 50%, currentColor 50%),
      linear-gradient(135deg, currentColor 50%, transparent 50%);
    background-position: calc(100% - 19px) 55%, calc(100% - 14px) 55%;
    background-size: 5px 5px, 5px 5px;
    background-repeat: no-repeat;
    padding-right: 38px;
  }
  .hint { font-size: 12.5px; color: var(--muted); margin: 0; }

  /* ---- output / code ------------------------------------------------ */
  .output { display: grid; gap: 10px; }
  .output-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
  }
  .output-head span {
    font-size: 11px;
    font-weight: 700;
    letter-spacing: 0.12em;
    text-transform: uppercase;
    color: var(--muted);
  }
  .copy {
    padding: 5px 10px;
    border-radius: 8px;
    border: 1px solid var(--line);
    background: var(--glass-strong);
    color: var(--muted);
    font: inherit;
    font-size: 12px;
    font-weight: 600;
    cursor: pointer;
  }
  .copy:hover { color: var(--ink); }
  .code {
    margin: 0;
    padding: 13px 14px;
    border-radius: 12px;
    background: var(--code-bg);
    border: 1px solid var(--line);
    font-family: var(--mono);
    font-size: 12.5px;
    line-height: 1.6;
    overflow-x: auto;
    white-space: pre;
    color: var(--ink);
  }
  .code code { font-family: inherit; }
  .status-line {
    min-height: 18px;
    font-size: 12.5px;
    color: var(--accent);
  }

  /* ---- footer ------------------------------------------------------- */
  .footnote {
    padding-left: max(16px, env(safe-area-inset-left, 0px));
    padding-right: max(16px, env(safe-area-inset-right, 0px));
    padding-bottom: 26px;
    text-align: center;
    font-size: 12.5px;
    color: var(--muted);
  }
  .footnote a { color: var(--muted); }
  .footnote a:hover { color: var(--ink); }

  .stack { display: grid; gap: 18px; }

  /* ---- toasts ------------------------------------------------------- */
  .toast-region {
    position: fixed;
    right: max(16px, env(safe-area-inset-right, 0px));
    bottom: max(16px, env(safe-area-inset-bottom, 0px));
    z-index: 40;
    display: grid;
    gap: 10px;
    width: min(360px, calc(100vw - 32px));
    pointer-events: none;
  }
  .toast {
    display: flex;
    align-items: flex-start;
    gap: 10px;
    padding: 12px 14px;
    border-radius: 14px;
    border: 1px solid var(--glass-edge);
    background: var(--glass-strong);
    box-shadow: var(--glass-shadow);
    backdrop-filter: blur(18px) saturate(160%);
    -webkit-backdrop-filter: blur(18px) saturate(160%);
    color: var(--ink);
    font-size: 13.5px;
    line-height: 1.45;
    pointer-events: auto;
    animation: toast-in 0.25s ease both;
  }
  .toast[data-kind="error"] { border-color: color-mix(in srgb, var(--danger) 55%, transparent); }
  .toast[data-kind="success"] { border-color: color-mix(in srgb, var(--ok) 55%, transparent); }
  .toast-icon { flex: none; margin-top: 1px; color: var(--accent); }
  .toast[data-kind="error"] .toast-icon { color: var(--danger); }
  .toast[data-kind="success"] .toast-icon { color: var(--ok); }
  .toast-icon svg { width: 16px; height: 16px; display: block; }
  .toast-close {
    margin-left: auto;
    border: 0;
    background: none;
    color: var(--muted);
    font-size: 16px;
    line-height: 1;
    cursor: pointer;
    padding: 2px;
  }
  .toast-close:hover { color: var(--ink); }
  @keyframes toast-in {
    from { opacity: 0; transform: translateY(8px); }
    to { opacity: 1; transform: none; }
  }
  @media (prefers-reduced-motion: reduce) {
    .toast { animation: none; }
  }

  /* ---- error boundary ---------------------------------------------- */
  .boundary {
    position: fixed;
    inset: 0;
    z-index: 50;
    display: grid;
    place-items: center;
    padding: 20px;
    background: color-mix(in srgb, var(--bg-deep) 62%, transparent);
    backdrop-filter: blur(6px);
    -webkit-backdrop-filter: blur(6px);
  }
  .boundary[hidden] { display: none; }
  .boundary-card { width: min(540px, 100%); }
  .boundary-card .dot { --tone: var(--danger); background: var(--danger); box-shadow: 0 0 0 4px color-mix(in srgb, var(--danger) 20%, transparent); }
  .boundary-card .eyebrow { color: var(--danger); }
  .boundary-card .code { white-space: pre-wrap; max-height: 220px; overflow: auto; margin-top: 12px; }

  /* ---- info sections ----------------------------------------------- */
  .section-head { display: grid; gap: 6px; margin-bottom: 16px; }
  .section-head h2 {
    margin: 0;
    font-family: var(--display);
    font-size: 1.15rem;
    letter-spacing: -0.01em;
  }
  .section-head p { margin: 0; color: var(--muted); font-size: 13.5px; }

  .steps { display: grid; gap: 14px; margin: 0; padding: 0; list-style: none; counter-reset: step; }
  .steps li {
    display: grid;
    grid-template-columns: auto minmax(0, 1fr);
    gap: 12px;
    align-items: start;
    color: var(--muted);
    font-size: 13.5px;
  }
  .steps li::before {
    counter-increment: step;
    content: counter(step);
    display: grid;
    place-items: center;
    width: 26px;
    height: 26px;
    border-radius: 9px;
    background: var(--tint);
    color: var(--accent);
    font-weight: 700;
    font-size: 12.5px;
  }
  .steps strong { color: var(--ink); font-weight: 600; }

  .param-list { display: grid; gap: 2px; }
  .param {
    display: grid;
    grid-template-columns: minmax(0, auto) minmax(0, 1fr);
    gap: 14px;
    align-items: baseline;
    padding: 10px 8px;
    border-radius: 10px;
  }
  .param:nth-child(odd) { background: color-mix(in srgb, var(--ink) 4%, transparent); }
  .param code {
    font-family: var(--mono);
    font-size: 12.5px;
    color: var(--accent);
    white-space: nowrap;
  }
  .param span { color: var(--muted); font-size: 13px; min-width: 0; }
  .param .req {
    margin-left: 8px;
    font-size: 10px;
    font-weight: 700;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: var(--accent);
    background: var(--tint);
    padding: 2px 6px;
    border-radius: 6px;
  }
  @media (max-width: 520px) {
    .param { grid-template-columns: minmax(0, 1fr); gap: 4px; }
  }

  .notes { display: grid; gap: 10px; margin: 0; padding: 0; list-style: none; }
  .notes li {
    display: grid;
    grid-template-columns: auto minmax(0, 1fr);
    gap: 10px;
    color: var(--muted);
    font-size: 13.5px;
  }
  .notes li::before {
    content: "";
    width: 7px;
    height: 7px;
    margin-top: 7px;
    border-radius: 50%;
    background: var(--accent);
    box-shadow: 0 0 0 3px color-mix(in srgb, var(--accent) 16%, transparent);
  }
  .notes strong { color: var(--ink); font-weight: 600; }

  .glass.panel { transition: transform 0.18s ease, box-shadow 0.18s ease; }
  @media (hover: hover) {
    .glass.panel:hover { transform: translateY(-2px); }
  }
  @media (prefers-reduced-motion: reduce) {
    .glass.panel { transition: none; }
  }
  /* ---- generator controls ------------------------------------------ */
  .chips { display: flex; flex-wrap: wrap; gap: 8px; }
  .chip {
    padding: 6px 12px;
    border-radius: 999px;
    border: 1px solid var(--line);
    background: var(--glass-strong);
    color: var(--muted);
    font: inherit;
    font-size: 12.5px;
    font-weight: 600;
    cursor: pointer;
    transition: color 0.15s ease, border-color 0.15s ease;
  }
  .chip:hover { color: var(--ink); border-color: var(--accent); }
  .chip[aria-pressed="true"] {
    color: var(--accent-ink);
    background: var(--accent);
    border-color: transparent;
  }
  .toggle-row { display: flex; flex-wrap: wrap; gap: 18px; }
  .toggle { display: inline-flex; align-items: center; gap: 9px; font-size: 13.5px; font-weight: 600; cursor: pointer; }
  .toggle input { position: absolute; opacity: 0; width: 0; height: 0; }
  .switch {
    width: 38px; height: 22px; border-radius: 999px; flex: none;
    background: var(--field); border: 1px solid var(--line);
    position: relative; transition: background 0.15s ease;
  }
  .switch::after {
    content: ""; position: absolute; top: 2px; left: 2px; width: 16px; height: 16px;
    border-radius: 50%; background: var(--muted); transition: transform 0.15s ease, background 0.15s ease;
  }
  .toggle input:checked + .switch { background: var(--accent); border-color: transparent; }
  .toggle input:checked + .switch::after { transform: translateX(16px); background: var(--accent-ink); }
  .toggle input:focus-visible + .switch { outline: 2px solid var(--accent); outline-offset: 2px; }

  details.advanced {
    border: 1px solid var(--line);
    border-radius: 12px;
    background: var(--field);
    padding: 0 14px;
  }
  details.advanced > summary {
    cursor: pointer;
    padding: 12px 0;
    font-size: 13px;
    font-weight: 600;
    color: var(--muted);
    list-style: none;
  }
  details.advanced > summary::-webkit-details-marker { display: none; }
  details.advanced > summary::before { content: "▸ "; color: var(--accent); }
  details.advanced[open] > summary::before { content: "▾ "; }
  details.advanced .adv-body { padding: 4px 0 14px; display: grid; gap: 12px; }

  /* ---- live preview ------------------------------------------------- */
  .preview-frame {
    position: relative;
    display: grid;
    place-items: center;
    min-height: 150px;
    border-radius: 14px;
    background: color-mix(in srgb, var(--bg-deep) 60%, transparent);
    border: 1px solid var(--line);
    overflow-x: auto;
    padding: 10px;
  }
  .preview-frame img { display: block; max-width: 100%; height: auto; margin: auto; }
  .preview-status {
    display: inline-flex; align-items: center; gap: 7px;
    font-size: 12.5px; color: var(--muted); min-height: 18px;
  }
  .preview-status .spinner {
    width: 12px; height: 12px; border-radius: 50%;
    border: 2px solid color-mix(in srgb, var(--accent) 30%, transparent);
    border-top-color: var(--accent);
    animation: spin 0.7s linear infinite;
  }
  @keyframes spin { to { transform: rotate(360deg); } }
  @media (prefers-reduced-motion: reduce) { .preview-status .spinner { animation: none; } }
  .preview-frame[data-state="error"] { border-color: color-mix(in srgb, var(--danger) 55%, transparent); }
  .inline-note { font-size: 12.5px; color: var(--muted); }
`;

const COPY_SCRIPT = `<script>
  (() => {
    for (const button of document.querySelectorAll("[data-copy]")) {
      button.addEventListener("click", async () => {
        const target = document.querySelector(button.getAttribute("data-copy"));
        if (!target) return;
        const text = (target.textContent ?? "").trim();
        const status = document.querySelector("[data-copy-status]");
        try {
          await navigator.clipboard.writeText(text);
          if (status) status.textContent = "Copied";
          window.toast?.("Copied to clipboard", "success");
        } catch {
          // Clipboard access can be refused; select the text so the visitor can
          // copy it with their own keyboard instead.
          const range = document.createRange();
          range.selectNodeContents(target);
          const selection = window.getSelection();
          selection?.removeAllRanges();
          selection?.addRange(range);
          if (status) status.textContent = "Press Ctrl/Cmd+C";
          window.toast?.("Clipboard blocked; text selected for you", "error");
        }
        setTimeout(() => {
          if (status) status.textContent = "";
        }, 2000);
      });
    }
  })();
</script>`;

const FONTS = `
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Sora:wght@500;600;700&family=JetBrains+Mono:wght@400;500&display=swap">`;

// Blocky gold trophy, matching the pixel-art cards.
const TROPHY_MARK =
  `<svg viewBox="0 0 24 24" shape-rendering="crispEdges" aria-hidden="true">
  <rect x="4" y="3" width="16" height="2" fill="#1b1b1b"/>
  <rect x="2.5" y="5" width="2" height="8" fill="#1b1b1b"/>
  <rect x="19.5" y="5" width="2" height="8" fill="#1b1b1b"/>
  <rect x="4.5" y="5" width="15" height="7" fill="#f2c53d"/>
  <rect x="4.5" y="5" width="6" height="2" fill="#ffe98a"/>
  <rect x="7" y="8" width="3" height="2" fill="#c8961e"/>
  <rect x="9.5" y="12" width="5" height="5" fill="#1b1b1b"/>
  <rect x="10.5" y="12" width="3" height="5" fill="#f2c53d"/>
  <rect x="6.5" y="17" width="11" height="3" fill="#1b1b1b"/>
  <rect x="7.5" y="17" width="9" height="2" fill="#f2c53d"/>
</svg>`;

// Same mark as the browser-tab icon, embedded so no external request is needed.
const FAVICON =
  `<link rel="icon" href="data:image/svg+xml,%3Csvg%20xmlns='http://www.w3.org/2000/svg'%20viewBox='0%200%2024%2024'%20shape-rendering='crispEdges'%3E%3Crect%20x='4'%20y='3'%20width='16'%20height='2'%20fill='%231b1b1b'/%3E%3Crect%20x='4.5'%20y='5'%20width='15'%20height='7'%20fill='%23f2c53d'/%3E%3Crect%20x='9.5'%20y='12'%20width='5'%20height='5'%20fill='%231b1b1b'/%3E%3Crect%20x='6.5'%20y='17'%20width='11'%20height='3'%20fill='%23f2c53d'/%3E%3C/svg%3E">`;

const BOUNDARY_SCRIPT = `<script>
  (() => {
    const region = document.querySelector("#toasts");
    const boundary = document.querySelector("#boundary");
    const detailEl = boundary?.querySelector("[data-boundary-detail]");
    const messageEl = boundary?.querySelector("[data-boundary-message]");
    const copyDetail = boundary?.querySelector("[data-copy-detail]");
    const ICONS = {
      info: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/></svg>',
      success: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>',
      error: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 8v5M12 16h.01"/><path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/></svg>',
    };

    window.toast = function (message, kind = "info") {
      if (!region) return;
      const el = document.createElement("div");
      el.className = "toast";
      el.dataset.kind = kind;
      el.setAttribute("role", kind === "error" ? "alert" : "status");
      el.innerHTML =
        '<span class="toast-icon" aria-hidden="true">' + (ICONS[kind] || ICONS.info) + "</span>" +
        '<span class="toast-body"></span>' +
        '<button class="toast-close" type="button" aria-label="Dismiss">×</button>';
      el.querySelector(".toast-body").textContent = String(message);
      const remove = () => {
        el.style.transition = "opacity .2s ease";
        el.style.opacity = "0";
        setTimeout(() => el.remove(), 200);
      };
      el.querySelector(".toast-close").addEventListener("click", remove);
      region.append(el);
      setTimeout(remove, kind === "error" ? 7000 : 3500);
    };

    function showBoundary(err) {
      if (!boundary) return;
      const detail =
        (err && err.stack) || String(err || "Unknown error");
      if (messageEl) {
        messageEl.textContent =
          "The page could not finish loading. You can retry, or copy the details below when reporting it.";
      }
      if (detailEl) {
        detailEl.hidden = false;
        detailEl.textContent = detail;
      }
      if (copyDetail) copyDetail.hidden = false;
      boundary.hidden = false;
      boundary.querySelector("[data-boundary-retry]")?.focus();
    }

    boundary?.querySelector("[data-boundary-retry]")?.addEventListener(
      "click",
      () => location.reload(),
    );
    copyDetail?.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(detailEl?.textContent || "");
        window.toast?.("Error details copied", "success");
      } catch {
        window.toast?.("Could not copy; select the text instead", "error");
      }
    });

    window.addEventListener("error", (event) => {
      // Ignore resource load failures (images, fonts) that carry no Error.
      if (event.error) showBoundary(event.error);
      else window.toast?.("A resource failed to load", "error");
    });
    window.addEventListener("unhandledrejection", (event) => {
      showBoundary(event.reason);
    });
  })();
</script>`;

const THEME_SCRIPT = `<script>
  (() => {
    const root = document.documentElement;
    const button = document.querySelector("#theme-toggle");
    const label = button?.querySelector("[data-theme-label]");
    const icon = button?.querySelector("[data-theme-icon]");

    const prefersDark = window.matchMedia("(prefers-color-scheme: dark)");
    const current = () =>
      root.dataset.theme ?? (prefersDark.matches ? "dark" : "light");

    function paint() {
      const isDark = current() === "dark";
      if (label) label.textContent = isDark ? "Light" : "Dark";
      if (icon) icon.innerHTML = isDark ? SUN : MOON;
      button?.setAttribute(
        "aria-label",
        isDark ? "Switch to light theme" : "Switch to dark theme",
      );
    }

    button?.addEventListener("click", () => {
      const next = current() === "dark" ? "light" : "dark";
      root.dataset.theme = next;
      try { localStorage.setItem("gpt-theme", next); } catch {}
      // Keep the choice in the URL so the copied link opens in the same mode.
      try {
        const url = new URL(location.href);
        url.searchParams.set("mode", next);
        history.replaceState(null, "", url);
      } catch {}
      paint();
    });

    prefersDark.addEventListener?.("change", paint);
    paint();
  })();
</script>`;

export function renderPage(options: PageOptions): string {
  const tone = options.tone ?? "neutral";
  const description = options.description ??
    "Dynamically generated GitHub stat trophies for your README.";

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${escapeHtml(options.title)}</title>
  <meta name="description" content="${escapeHtml(description)}">
  <meta name="color-scheme" content="light dark">
  <meta name="robots" content="noindex">
  ${FONTS}
  ${FAVICON}
  ${THEME_BOOT}
  <style>${STYLES}</style>
</head>
<body>
  <a class="skip" href="#main">Skip to content</a>
  <header class="topbar">
    <a class="brand" href="/">
      <span class="brand-mark">${TROPHY_MARK}</span>
      <span>GitHub Profile Trophy</span>
    </a>
    <button class="theme-toggle" id="theme-toggle" type="button">
      <span data-theme-icon aria-hidden="true"></span>
      <span data-theme-label>Dark</span>
    </button>
  </header>
  <main class="stage" id="main" data-tone="${tone}"${
    options.single ? ' data-single="true"' : ""
  }>
    ${options.body}
  </main>
  <footer class="footnote">
    Rendered on demand · <a href="https://github.com/ryo-ma/github-profile-trophy">View the project on GitHub</a>
  </footer>

  <div class="toast-region" id="toasts" aria-live="polite" aria-atomic="false"></div>

  <div class="boundary" id="boundary" hidden>
    <div class="glass panel boundary-card" role="alertdialog" aria-labelledby="boundary-title" aria-describedby="boundary-desc">
      <p class="eyebrow"><span class="dot" aria-hidden="true"></span>Something went wrong</p>
      <h1 id="boundary-title">This page hit an unexpected error</h1>
      <p class="lede" id="boundary-desc" data-boundary-message>The page could not finish loading. You can retry, or copy the details below when reporting it.</p>
      <pre class="code" data-boundary-detail hidden></pre>
      <div class="actions">
        <button class="btn btn-primary" type="button" data-boundary-retry>Retry</button>
        <button class="btn btn-ghost" type="button" data-copy-detail hidden>Copy details</button>
        <a class="btn btn-ghost" href="/">Start over</a>
      </div>
    </div>
  </div>

  <script>
    const SUN = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>';
    const MOON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>';
  </script>
  ${THEME_SCRIPT}
  ${COPY_SCRIPT}
  ${BOUNDARY_SCRIPT}
</body>
</html>`;
}
