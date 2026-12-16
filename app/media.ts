import media from "./media.json";

function candidates(name: keyof typeof media) {
  const asset = media[name];
  const files = asset.widths.map((width) => `/optimized/${name}-${width}.webp ${width}w`);
  if ("originalWidth" in asset) files.push(`/images/${asset.file} ${asset.originalWidth}w`);
  return files.join(", ");
}

// Match the portrait overscan and the landscape's 785px minimum height with object-fit: cover.
export const landscape = {
  media: "(min-width: 960px)",
  srcSet: candidates("landscape"),
  sizes: "(min-width: 1395px) 100vw, 1395px",
};
export const portrait = {
  media: "(max-width: 959px)",
  srcSet: candidates("portrait"),
  sizes: "(min-height: 740px) min(118vw, 640px), 100vw",
};
export const gallery = {
  ombre: candidates("ombre"),
  rose: candidates("rose"),
  nude: candidates("nude"),
  sizes: "(min-width: 1180px) 343px, (min-width: 960px) calc((100vw - 152px) / 3), (min-width: 680px) calc(100vw - 64px), calc(100vw - 44px)",
};
// A landscape photo fills a 4:5 frame. Allow for pixels beyond the visible crop.
export const about = {
  srcSet: candidates("about"),
  sizes: "(min-width: 1180px) 1042px, (min-width: 960px) calc(103vw - 175px), (min-width: 680px) calc(187.6vw - 120px), calc(187.6vw - 82px)",
};
