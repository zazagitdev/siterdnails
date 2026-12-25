import assert from "node:assert/strict";
import test from "node:test";

import { renderWorker } from "../scripts/test-worker.mjs";

test("renders the site in the worker runtime without development metadata", async () => {
  const response = await renderWorker();

  assert.equal(response.status, 200);
  assert.match(
    response.headers.get("content-type") ?? "",
    /^text\/html\b/i,
  );
  assert.match(
    response.headers.get("cache-control") ?? "",
    /\bno-store\b/i,
  );

  const html = response.html;

  assert.doesNotMatch(html, /name="codex-preview"/);
  assert.match(
    html,
    /<header(?=[^>]*\bclass=["'][^"']*\bsite-header\b[^"']*\bis-at-hero\b[^"']*["'])(?=[^>]*\bdata-scroll-state=["']hero-top["'])[^>]*>/i,
  );
});
