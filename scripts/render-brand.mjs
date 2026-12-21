// Run with node scripts/render-brand.mjs after updating the site artwork.
import { readFile } from "node:fs/promises";
import { chromium } from "@playwright/test";
import "./render-hero.mjs";

const browser = await chromium.launch();
try {
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
  const hero = await readFile("public/images/momentitos-hero.png", "base64");
  await page.setContent(`<!doctype html><html lang="es"><meta charset="utf-8">
    <style>
      body{margin:0; background:#fff5e5; color:#253d33; font-family:Arial,sans-serif}
      main{height:630px; box-sizing:border-box; padding:66px 64px; position:relative; overflow:hidden}
      h1{font-size:90px; line-height:.93; letter-spacing:-6px; margin:75px 0 40px}
      strong{font-size:42px; letter-spacing:-2px}
      em,span{color:#b32b40}
      p{font-size:26px; font-weight:bold}
      img{position:absolute; width:940px; left:228px; top:60px}
      .sparkle{position:absolute; top:36px; right:170px; font-size:62px; color:#e6a22f}
    </style>
    <main>
      <strong>momenti<span>tos</span></strong>
      <h1>Regala<br/><em>tiempo</em><br/>juntos.</h1>
      <p>24 tarjetas para compartir</p>
      <div class="sparkle">✦</div>
      <img alt="" src="data:image/png;base64,${hero}">
    </main></html>`);
  await page.screenshot({ path: "public/images/og-image.png" });
  const icon = await readFile("public/favicon.svg", "utf8");
  for (const [file, size, margin] of [
    ["icon-32", 32, 0], ["apple-touch-icon", 180, 0],
    ["icon-192", 192, 0], ["icon-512", 512, 0], ["icon-maskable", 512, 60],
  ]) {
    await page.setViewportSize({ width: size, height: size });
    await page.setContent(`<style>body{margin:${margin}px;background:${size === 32 ? "transparent" : "#253d33"}}svg{display:block;width:100%}</style>${icon}`);
    await page.screenshot({ path: `public/${file}.png`, omitBackground: true });
  }
} finally {
  await browser.close();
}
