// The 500 page. Built from the same index.html template as every other page, so it
// gets the site styles; but without Vue
const escapeHtml = (s: string) =>
  s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

const FALLBACK_TEMPLATE =
  '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><!--head-tags--></head><body><div id="app"><!--ssr-outlet--></div></body></html>';

// `details` is shown only when given (pass it in development, never in production):
export function renderErrorPage(template = FALLBACK_TEMPLATE, details?: string): string {
  const head = `<title>Something went wrong · Parts catalog</title>
<meta name="robots" content="noindex">
<style>
  .error-page { display: flex; flex-direction: column; align-items: center; gap: var(--space-sm); padding: var(--space-xl) var(--space-md); text-align: center; }
  .error-page .code { margin: 0; font-size: clamp(4rem, 14vw, 7rem); font-weight: 700; line-height: 1; color: hsla(160, 100%, 30%, 1); opacity: 0.85; }
  .error-page .details { max-width: 100%; margin: 0; padding: 2px 10px; border-radius: 6px; font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; font-size: 0.85rem; color: var(--color-text-muted); background: var(--color-background-mute); overflow-wrap: anywhere; white-space: pre-wrap; text-align: left; }
</style>`;

  const body = `<main><div class="error-page">
  <p class="code" aria-hidden="true">500</p>
  <h1>Something went wrong</h1>
  <p class="muted">An unexpected error occurred. Please try again in a moment.</p>
  <p class="chips"><a href="/" class="chip">Home</a><a href="/catalog" class="chip">Catalog</a></p>
  ${details ? `<pre class="details">${escapeHtml(details)}</pre>` : ""}
</div></main>`;

  return (
    template
      // no client bundle: it would try to hydrate the app over this page
      .replace(/<script type="module"[^>]*><\/script>/g, "")
      .replace("<!--head-tags-->", head)
      .replace("<!--ssr-outlet-->", body)
  );
}
