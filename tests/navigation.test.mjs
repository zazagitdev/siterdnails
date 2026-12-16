import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

const html = await readFile(new URL("../.next/server/app/index.html", import.meta.url), "utf8");

test("closed mobile navigation is inert and each menu link has a destination", () => {
  const toggle = html.match(/<button [^>]*class="mobile-menu-toggle"[^>]*>/)?.[0];
  assert.match(toggle, /aria-expanded="false"/);
  assert.match(toggle, /aria-controls="mobile-navigation"/);

  const nav = html.match(/(<nav [^>]*id="mobile-navigation"[^>]*>)(.*?)<\/nav>/s);
  assert.ok(nav);
  assert.match(nav[1], /aria-hidden="true"/);
  assert.match(nav[1], /\binert(?:=|\s|>)/);
  const links = [...nav[2].matchAll(/href="#([^"]+)"/g)];
  assert.ok(links.length > 1);
  for (const [, id] of links) {
    assert.ok(html.includes(' id="' + id + '"'), 'Missing destination #' + id);
  }
});

test("FAQ buttons control distinct, initially collapsed answers without inline height limits", () => {
  const questions = html.match(/<button [^>]*class="faq-question"[^>]*>/g);
  const answers = html.match(/<div [^>]*class="faq-answer-shell"[^>]*>/g);
  assert.ok(questions?.length);
  assert.equal(answers?.length, questions.length);
  const targets = new Set();
  for (const question of questions) {
    assert.match(question, /aria-expanded="false"/);
    const id = question.match(/ id="([^"]+)"/)?.[1];
    const target = question.match(/aria-controls="([^"]+)"/)?.[1];
    assert.ok(id && target);
    assert.ok(!targets.has(target));
    targets.add(target);
    const answer = answers.find(tag => tag.includes(' id="' + target + '"'));
    assert.ok(answer?.includes('aria-labelledby="' + id + '"'));
    assert.match(answer, /aria-hidden="true"/);
    assert.doesNotMatch(answer, /(?:max-)?height\s*:/);
  }
});
