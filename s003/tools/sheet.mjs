// Kontaktówka: renderuje podane czasy i skleja w siatkę do szybkiej oceny kadrów.
import { createCanvas } from "@napi-rs/canvas";
import fs from "node:fs";
import path from "node:path";
import { drawFrame } from "../src/main.js";

const times = process.argv.slice(2).map(Number);
const out = process.env.SHEET_OUT || "build/probe/sheet.png";
const cols = Number(process.env.COLS || 3);
const tw = Number(process.env.TW || 620), th = Math.round(tw * 9 / 16);
const rows = Math.ceil(times.length / cols);
const c = createCanvas(cols * tw, rows * th), x = c.getContext("2d");
x.fillStyle = "#101010"; x.fillRect(0, 0, c.width, c.height);
const frames = [];
for (const t of times) {
  const t0 = performance.now();
  const cv = drawFrame(t);
  const i = frames.length;
  const px = (i % cols) * tw, py = Math.floor(i / cols) * th;
  x.drawImage(cv, px, py, tw, th);
  frames.push({ t, ms: performance.now() - t0 });
}
frames.forEach((f, i) => {
  const px = (i % cols) * tw, py = Math.floor(i / cols) * th;
  x.fillStyle = "rgba(0,0,0,0.55)"; x.fillRect(px, py + th - 26, 150, 26);
  x.fillStyle = "#9fe8ff"; x.font = "16px monospace";
  x.fillText(`${f.t.toFixed(1)}s ${f.ms.toFixed(0)}ms`, px + 8, py + th - 8);
  x.strokeStyle = "#1c1c1c"; x.strokeRect(px, py, tw, th);
});
fs.writeFileSync(out, c.toBuffer("image/png"));
console.log(out, frames.map((f) => f.ms.toFixed(0)).join("/"), "ms");
