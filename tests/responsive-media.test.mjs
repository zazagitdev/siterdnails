import assert from "node:assert/strict";
import { readFile, stat } from "node:fs/promises";
import test from "node:test";
import sharp from "sharp";

const html = await readFile(new URL("../.next/server/app/index.html", import.meta.url), "utf8");
const media = JSON.parse(await readFile(new URL("../app/media.json", import.meta.url)));
const asset = (path) => new URL("../public/" + path, import.meta.url);

test("responsive images exist at their declared widths and are lighter than the originals", async () => {
  for (const [name, entry] of Object.entries(media)) {
    const original = asset("images/" + entry.file);
    const source = await sharp(await readFile(original)).metadata();
    const { size } = await stat(original);
    for (const width of entry.widths) {
      const file = "optimized/" + name + "-" + width + ".webp";
      assert.ok(html.includes("/" + file + " " + width + "w"), file);
      const image = await sharp(await readFile(asset(file))).metadata();
      assert.equal(image.width, width);
      assert.equal(image.height, Math.round(source.height * width / source.width));
      assert.ok((await stat(asset(file))).size < size, file);
    }
  }
});

test("hero preloads match each picture source and gallery photos remain lazy", () => {
  const sources = html.match(/<source [^>]*type="image\/webp"[^>]*>/g);
  const preloads = html.match(/<link [^>]*as="image"[^>]*imageSrcSet="[^"]+"[^>]*>/gi);
  assert.equal(sources.length, 2);
  assert.equal(preloads.length, 2);
  for (const source of sources) {
    const media = source.match(/media="[^"]+"/)[0];
    const preload = preloads.find((tag) => tag.includes(media));
    assert.ok(preload, media);
    assert.equal(preload.match(/imageSrcSet="([^"]+)"/i)[1], source.match(/srcSet="([^"]+)"/i)[1]);
    assert.equal(preload.match(/imageSizes="([^"]+)"/i)[1], source.match(/sizes="([^"]+)"/i)[1]);
  }
  assert.match(html, /<img [^>]*hero-mobile[^>]*fetchPriority="high"/i);
  assert.equal(html.match(/<img [^>]*loading="lazy"[^>]*>/g).length, 4);
});
