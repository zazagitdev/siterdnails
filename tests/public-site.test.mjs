import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

const build = file => readFile(new URL("../.next/" + file, import.meta.url), "utf8");
const html = await build("server/app/index.html");

test("landing page uses the approved external providers and keeps internal scheduling separate", () => {
  assert.doesNotMatch(html, /name="codex-preview"|agenda-renata-dias\.|\/api\/admin\//);
  assert.match(html, /href="https:\/\/online\.maapp\.com\.br\/Renatadiasnails"/);
  const allowed = new Set(["online.maapp.com.br", "wa.me", "www.instagram.com", "www.google.com"]);
  for (const [tag, href] of html.matchAll(/<a\b[^>]*href="(https:[^"]+)"[^>]*>/g)) {
    assert.ok(allowed.has(new URL(href).hostname), tag);
    if (tag.includes('target="_blank"')) assert.match(tag, /rel="[^"]*no(?:opener|referrer)/);
  }
  assert.match(html, /<iframe [^>]+src="https:\/\/maps\.google\.com\//);
  for (const [,source] of html.matchAll(/<script [^>]*src="([^"]+)"/g)) assert.match(source,/^\/_next\//);
});

test("production routes enforce browser protections and preserve the map", async () => {
  const manifest = JSON.parse(await build("routes-manifest.json"));
  const rules = manifest.headers.find(rule => rule.source === "/:path*");
  const headers = Object.fromEntries(rules.headers.map(({key,value}) => [key.toLowerCase(), value]));
  assert.equal(headers["x-frame-options"], "DENY");
  assert.equal(headers["x-content-type-options"], "nosniff");
  assert.match(headers["permissions-policy"], /camera=\(\)/);
  const policy = headers["content-security-policy"];
  for (const rule of ["object-src 'none'", "base-uri 'none'", "frame-ancestors 'none'", "script-src-attr 'none'", "connect-src 'self'", "frame-src https://maps.google.com"]) {
    assert.ok(policy.includes(rule), rule);
  }
  assert.doesNotMatch(policy, /unsafe-eval/);
});
