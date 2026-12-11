// Ráfaga de capturas del título del splash durante la ola de saltos. Uso: node ver_ola.mjs <carpeta>
import { chromium } from "playwright-core";
import { spawn } from "node:child_process";
const sal = process.argv[2], DIST = "/home/yisus/Documents/proyectos/mapa/app/dist/ella", PUERTO = 8799;
const srv = spawn("python3", ["-m", "http.server", String(PUERTO), "--bind", "127.0.0.1", "--directory", DIST], { stdio: "ignore" });
await new Promise(r => setTimeout(r, 700));
const nav = await chromium.launch({ executablePath: "/usr/bin/google-chrome", headless: true });
const ctx = await nav.newContext({ viewport: { width: 402, height: 874 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true, serviceWorkers: "block" });
await ctx.addInitScript(() => { localStorage.setItem("nuestroviaje-estado", JSON.stringify({ dia: 0, abiertas: {}, fotos: {}, rescatadas: {}, fin: false, visto: true })); });
const pag = await ctx.newPage();
await pag.goto(`http://127.0.0.1:${PUERTO}/`); await pag.waitForTimeout(5050);
for (let k = 0; k < 10; k++) { await pag.screenshot({ path: `${sal}/ola-${k}.png`, clip: { x: 0, y: 110, width: 402, height: 110 } }); await pag.waitForTimeout(60); }
for (let k = 0; k < 4; k++) { await pag.screenshot({ path: `${sal}/coin-${k}.png`, clip: { x: 60, y: 740, width: 282, height: 60 } }); await pag.waitForTimeout(140); }
await nav.close(); srv.kill();
