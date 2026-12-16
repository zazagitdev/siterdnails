import { copyFile, mkdir, readFile, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import sharp from "sharp";

const require = createRequire(import.meta.url);
const media = JSON.parse(await readFile(new URL("../app/media.json", import.meta.url)));
const output = new URL("../public/optimized/", import.meta.url);
const original = (file) => new URL("../public/images/" + file, import.meta.url);
await mkdir(output, { recursive: true });

// Keep the originals untouched. Never enlarge a source or change its composition.
for (const [name, asset] of Object.entries(media)) {
  const source = sharp(await readFile(original(asset.file)));
  const { width } = await source.metadata();
  if (width !== (asset.originalWidth ?? asset.widths.at(-1))) {
    throw new Error(`Check the widths in app/media.json for ${asset.file}`);
  }
  for (const size of asset.widths) {
    const filename = `${name}-${size}.webp`;
    const image = await source.clone()
      .resize({ width: size, withoutEnlargement: true })
      .webp({ quality: asset.originalWidth ? 92 : 95, effort: 5 })
      .toBuffer({ resolveWithObject: true });
    if (image.info.width !== size) throw new Error(`Invalid width for ${filename}`);
    await writeFile(new URL(filename, output), image.data);
  }
}

// The largest logo slot is 132 CSS pixels. Retain transparency and detail at 3x.
const logo = sharp(await readFile(original("renata-dias-logo-transparent-2026.png")));
await writeFile(new URL("rd.webp", output),
  await logo.clone().resize(420).webp({ lossless: true }).toBuffer());
await writeFile(new URL("rd.png", output),
  await logo.clone().resize(96, 96, { fit: "contain", background: "#0000" }).png().toBuffer());

// Stable URLs let the preload scanner discover the first screen's font files.
for (const [family, weight] of [["mulish", 500], ["cormorant-garamond", 500], ["cormorant-garamond", 600]]) {
  const filename = `${family}-latin-${weight}-normal.woff2`;
  await copyFile(require.resolve(`@fontsource/${family}/files/${filename}`), new URL(filename, output));
}
