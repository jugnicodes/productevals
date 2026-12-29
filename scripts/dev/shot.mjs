// Dev helper: real-time screenshot of a page via Chrome DevTools Protocol (waits for hydration).
// Usage: node scripts/dev/shot.mjs <url> <out.png> [width=1360] [height=1000] [waitMs=4000] [cookie]
import { spawn } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
const [url, out, w = "1360", h = "1000", wait = "4000", cookie] = process.argv.slice(2);
const chrome = ["C:/Program Files/Google/Chrome/Application/chrome.exe", "C:/Program Files (x86)/Google/Chrome/Application/chrome.exe"].find((p) => fs.existsSync(p));
const port = 9300 + Math.floor(Math.random() * 500);
const dir = fs.mkdtempSync(path.join(os.tmpdir(), "shot-"));
const p = spawn(chrome, ["--headless=new", "--disable-gpu", "--hide-scrollbars", `--remote-debugging-port=${port}`, `--user-data-dir=${dir}`, `--window-size=${w},${h}`, "about:blank"], { stdio: "ignore" });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let ws;
for (let i = 0; i < 50 && !ws; i++) { try { const t = await (await fetch(`http://127.0.0.1:${port}/json`)).json(); const pg = t.find((x) => x.type === "page"); if (pg) ws = pg.webSocketDebuggerUrl; } catch {} if (!ws) await sleep(200); }
const sock = new WebSocket(ws); await new Promise((r) => (sock.onopen = r));
let n = 0; const pending = new Map();
sock.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id && pending.has(d.id)) { pending.get(d.id)(d.result ?? d); pending.delete(d.id); }
  if (d.method === "Runtime.exceptionThrown") console.log("EXCEPTION", d.params.exceptionDetails.exception?.description?.slice(0, 600) ?? d.params.exceptionDetails.text);
  if (d.method === "Runtime.consoleAPICalled" && ["error", "warning"].includes(d.params.type)) console.log("CONSOLE", d.params.type, d.params.args.map((a) => a.value ?? a.description).join(" ").slice(0, 600));
  if (d.method === "Log.entryAdded" && d.params.entry.level === "error") console.log("LOG", d.params.entry.text.slice(0, 300), d.params.entry.url ?? ""); };
const send = (method, params = {}) => new Promise((r) => { const id = ++n; pending.set(id, r); sock.send(JSON.stringify({ id, method, params })); });
await send("Network.enable"); await send("Runtime.enable"); await send("Log.enable");
if (cookie) { const [name, ...v] = cookie.split("="); await send("Network.setCookie", { name, value: v.join("="), url }); }
await send("Emulation.setDeviceMetricsOverride", { width: +w, height: +h, deviceScaleFactor: 1, mobile: +w < 600 });
await send("Page.enable"); await send("Page.navigate", { url }); await sleep(+wait);
// AFTER=1: run the probe first, then capture (for screenshots of interactive states)
let r;
if (!process.env.AFTER) r = await send("Page.captureScreenshot", { format: "png", captureBeyondViewport: true, clip: { x: 0, y: 0, width: +w, height: +h, scale: 1 } });
const ev = await send("Runtime.evaluate", { expression: process.env.PROBE ?? "document.querySelector('canvas')?.width + ' hydrated:' + !!window.next", returnByValue: true, awaitPromise: true }); console.log("probe", ev.result?.value);
if (process.env.AFTER) r = await send("Page.captureScreenshot", { format: "png", captureBeyondViewport: true, clip: { x: 0, y: 0, width: +w, height: +h, scale: 1 } });
fs.writeFileSync(out, Buffer.from(r.data, "base64")); sock.close(); p.kill(); console.log("saved", out);
