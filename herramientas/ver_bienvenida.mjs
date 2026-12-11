// Captura de la bienvenida de la primera vez (con la caja de instalar del iPhone). Uso: node ver_bienvenida.mjs <carpeta>
import { chromium } from "playwright-core";
import { spawn } from "node:child_process";
const sal = process.argv[2], DIST = "/home/yisus/Documents/proyectos/mapa/app/dist/ella", PUERTO = 8802;
const srv = spawn("python3", ["-m", "http.server", String(PUERTO), "--bind", "127.0.0.1", "--directory", DIST], { stdio: "ignore" });
await new Promise(r => setTimeout(r, 700));
const nav = await chromium.launch({ executablePath: "/usr/bin/google-chrome", headless: true });
const ctx = await nav.newContext({ viewport: { width: 402, height: 874 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, serviceWorkers: "block",
  userAgent: "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1" });
const pag = await ctx.newPage(); const err = []; pag.on("pageerror", e => err.push(e.message));
await pag.goto(`http://127.0.0.1:${PUERTO}/`); await pag.waitForTimeout(1200);
await pag.click("#splash"); await pag.waitForTimeout(2600);
await pag.screenshot({ path: `${sal}/bienvenida-1.png` }); await pag.waitForTimeout(1500); await pag.screenshot({ path: `${sal}/bienvenida-2.png` });
console.log("errores:", err);
await nav.close(); srv.kill();
