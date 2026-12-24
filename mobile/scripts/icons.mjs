// Dibuja los iconos de la app a partir de un solo diseño: un anillo de historia con la inicial dentro.
// Uso, desde la carpeta raíz del proyecto: node mobile/scripts/icons.mjs
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "@playwright/test";

const mobile = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const font = readFileSync(path.join(mobile, "node_modules/@expo-google-fonts/gabarito/900Black/Gabarito_900Black.ttf")).toString("base64");

/** Anillo de tres partes, como el de una historia, con la V dentro, en un lienzo de 1024. */
const mark = () => {
  const radius = 372;
  const gap = 15;
  const at = (degrees) => {
    const a = ((degrees - 90) * Math.PI) / 180;
    return `${(512 + radius * Math.cos(a)).toFixed(1)} ${(512 + radius * Math.sin(a)).toFixed(1)}`;
  };
  const arcs = [0, 1, 2].map((i) => `M${at(i * 120 + gap)}A${radius} ${radius} 0 0 1 ${at((i + 1) * 120 - gap)}`).join("");
  return `<path d="${arcs}" fill="none" stroke="#fff" stroke-width="64" stroke-linecap="round"/>
    <text x="512" y="726" font-family="A" font-size="630" text-anchor="middle" fill="#fff">V</text>`;
};
const svg = (inner, { background = "", scale = 1 } = {}) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024" width="100%" height="100%">${background ? `<rect width="1024" height="1024" fill="${background}"/>` : ""}
  <g transform="translate(512 512) scale(${scale}) translate(-512 -512)">${inner}</g></svg>`;

const RED = "#d92d12";
const images = [
  ["icon.png", 1024, svg(mark(), { background: RED, scale: 0.9 })],
  // Android recorta con la forma del móvil: el dibujo va dentro de la zona segura.
  ["android-icon-foreground.png", 1024, svg(mark(), { scale: 0.66 })],
  ["android-icon-monochrome.png", 1024, svg(mark(), { scale: 0.66 })],
  ["splash-icon.png", 1024, svg(mark(), { scale: 1.2 })],
  ["notification-icon.png", 96, svg(mark(), { scale: 1.2 })],
  ["favicon.png", 64, svg(mark(), { background: RED })],
];

const browser = await chromium.launch({ channel: process.env.PW_CHANNEL ?? "msedge" });
const page = await browser.newPage();
for (const [name, size, content] of images) {
  await page.setViewportSize({ width: size, height: size });
  await page.setContent(`<style>@font-face{font-family:A;src:url(data:font/ttf;base64,${font})}body{margin:0;width:${size}px;height:${size}px}</style>${content}`);
  await page.evaluate(() => document.fonts.load("100px A"));
  await page.screenshot({ path: path.join(mobile, "assets", name), omitBackground: true });
}
await browser.close();
