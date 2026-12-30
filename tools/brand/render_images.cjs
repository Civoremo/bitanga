#!/usr/bin/env node
/**
 * Rasterise the PNG icons and share images from the generated SVGs.
 * Run after tools/brand/build_logo.py:
 *
 *   node tools/brand/render_images.cjs
 *
 * Uses `sharp`, which Next.js already installs for image optimisation.
 *
 * Writes:
 *   src/app/apple-icon.png        180 x 180, B mark on the dark page colour
 *   src/app/opengraph-image.png   1200 x 630, dark logo centred
 *   src/app/twitter-image.png     same image for X / Twitter cards
 */
const fs = require("node:fs");
const path = require("node:path");
const sharp = require("sharp");

const root = path.resolve(__dirname, "../..");
const DARK_PAGE = "#0d1014"; // --paper in the dark theme

const read = (rel) => fs.readFileSync(path.join(root, rel), "utf8");

/** Render an SVG string to fit inside w x h, centred on a solid background. */
async function onBackground(svg, w, h, box) {
  const art = await sharp(Buffer.from(svg), { density: 600 })
    .resize({ width: box[0], height: box[1], fit: "inside" })
    .png()
    .toBuffer();
  return sharp({
    create: { width: w, height: h, channels: 4, background: DARK_PAGE },
  })
    .composite([{ input: art, gravity: "centre" }])
    .png({ compressionLevel: 9 });
}

async function main() {
  // If the mark has the optional slate outline (for light backgrounds),
  // use white here.
  const mark = read("public/brand/bitanga-mark.svg").replace(
    /fill="#334155"/g,
    'fill="#FFFFFF"'
  );
  await (await onBackground(mark, 180, 180, [140, 140])).toFile(
    path.join(root, "src/app/apple-icon.png")
  );

  const logo = read("public/brand/bitanga-studio-dark.svg");
  const share = await (await onBackground(logo, 1200, 630, [1000, 430])).toBuffer();
  for (const name of ["opengraph-image.png", "twitter-image.png"]) {
    fs.writeFileSync(path.join(root, "src/app", name), share);
  }
  console.log("wrote apple-icon.png, opengraph-image.png, twitter-image.png");
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
