/**
 * Génère les PNG placeholders des sweats dans /public/products à partir de data/products.ts.
 *
 *   npm run placeholders                 → tous les produits
 *   npm run placeholders -- heather      → un seul produit
 *
 * Utilise Playwright (Chromium) pour rendre les SVG avec transparence, puis sharp pour compresser.
 * Remplace simplement ces fichiers par tes propres PNG détourés (mêmes noms) quand tu les as.
 */
import { createRequire } from "node:module";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";
import { PRODUCTS } from "../data/products.ts";
import { BRAND } from "../data/brand.ts";
import { dyeMaskSVG, hoodieSVG } from "./hoodie-svg.mts";

const require = createRequire(import.meta.url);
const { chromium } = require("playwright") as typeof import("playwright");

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const pub = path.join(root, "public");

async function fontFace(family: string, file: string, weight = 400) {
  const data = await readFile(path.join(root, "node_modules/@fontsource", file));
  return `@font-face{font-family:'${family}';font-weight:${weight};src:url(data:font/woff2;base64,${data.toString("base64")}) format('woff2');}`;
}

async function main() {
  const only = process.argv.slice(2).filter((a) => !a.startsWith("-"));
  const fonts = [
    await fontFace("Instrument Serif", "instrument-serif/files/instrument-serif-latin-400-normal.woff2"),
    await fontFace("Inter", "inter/files/inter-latin-500-normal.woff2", 500),
    await fontFace("Inter", "inter/files/inter-latin-600-normal.woff2", 600),
  ].join("");

  const browser = await chromium.launch();
  const page = await browser.newPage({ deviceScaleFactor: 1 });
  await page.setContent(
    `<html><head><style>${fonts} html,body{margin:0;background:transparent}</style></head>
     <body><div id="stage" style="display:inline-block;line-height:0"></div>
     <span style="font-family:'Instrument Serif'">a</span><span style="font-family:Inter;font-weight:500">a</span><span style="font-family:Inter;font-weight:600">a</span></body></html>`,
  );
  await page.evaluate(() => document.fonts.ready);

  const render = async (svg: string, outFile: string) => {
    await page.evaluate((markup) => {
      document.getElementById("stage")!.innerHTML = markup;
    }, svg);
    const el = await page.$("#stage svg");
    const png = await el!.screenshot({ omitBackground: true, type: "png" });
    const optimised = await sharp(png)
      .png({ palette: true, quality: 92, effort: 10, dither: 0.6, compressionLevel: 9 })
      .toBuffer();
    await mkdir(path.dirname(outFile), { recursive: true });
    await writeFile(outFile, optimised);
    return optimised.length;
  };

  let total = 0;
  let count = 0;
  for (const [index, product] of PRODUCTS.entries()) {
    if (only.length && !only.includes(product.id)) continue;
    for (const colorway of product.colorways) {
      const style = {
        color: colorway.swatch,
        melange: colorway.melange,
        brand: BRAND.name,
        tagline: BRAND.tagline,
        monogram: BRAND.monogram,
        seed: index * 7 + 3,
      };
      for (const view of ["front", "side", "back"] as const) {
        const src = colorway.images[view];
        if (!src) continue;
        total += await render(hoodieSVG(view, style), path.join(pub, src));
        count++;
      }
    }
    console.log(`✓ ${product.name}`);
  }

  total += await render(dyeMaskSVG(), path.join(pub, "masks/dye.png"));
  await browser.close();
  console.log(`${count} images · ${(total / 1024 / 1024).toFixed(1)} Mo`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
