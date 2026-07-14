/**
 * Rasterizes the app icon SVG into the PNG sizes the manifest needs.
 * Run once (or after changing the logo): node scripts/make-icons.mjs
 */
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const root = path.join(import.meta.dirname, "..");
const outDir = path.join(root, "public", "icons");
fs.mkdirSync(outDir, { recursive: true });

// Bottle-green plate with the code-plate style "MH" monogram.
const logo = (pad) => `<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512">
  <rect width="512" height="512" rx="${pad > 0 ? 0 : 96}" fill="#2d5a41"/>
  <text x="256" y="${300 + pad / 4}" font-family="Georgia, 'Times New Roman', serif"
        font-size="${232 - pad}" font-weight="bold" fill="#f4f8f5"
        text-anchor="middle">MH</text>
  <rect x="${96 + pad / 2}" y="${352 + pad / 4}" width="${320 - pad}" height="14" rx="7" fill="#8fc7a6"/>
</svg>`;

await sharp(Buffer.from(logo(0))).resize(192, 192).png().toFile(path.join(outDir, "icon-192.png"));
await sharp(Buffer.from(logo(0))).resize(512, 512).png().toFile(path.join(outDir, "icon-512.png"));
// Maskable: full-bleed background with extra safe-zone padding.
await sharp(Buffer.from(logo(96))).resize(512, 512).png().toFile(path.join(outDir, "icon-maskable-512.png"));
await sharp(Buffer.from(logo(0))).resize(180, 180).png().toFile(path.join(outDir, "apple-touch-icon.png"));
await sharp(Buffer.from(logo(0))).resize(32, 32).png().toFile(path.join(root, "app", "icon.png"));

console.log("icons written to public/icons/");
