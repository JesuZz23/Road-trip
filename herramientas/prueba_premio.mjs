// Captura el botón "Ir por la recompensa" (último día completo). Uso: node prueba_premio.mjs <salida.png>
import { chromium } from "playwright-core";
import { spawn } from "node:child_process";
const [sal = "premio.png"] = process.argv.slice(2);
const DIST = "/home/yisus/Documents/proyectos/mapa/app/dist/ella", PUERTO = 8793;
const srv = spawn("python3", ["-m", "http.server", String(PUERTO), "--bind", "127.0.0.1", "--directory", DIST], { stdio: "ignore" });
await new Promise(r => setTimeout(r, 700));
const nav = await chromium.launch({ executablePath: "/usr/bin/google-chrome", headless: true });
const ctx = await nav.newContext({ viewport: { width: 402, height: 874 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true, serviceWorkers: "block" });
await ctx.addInitScript(() => { localStorage.setItem("nuestroviaje-estado", JSON.stringify({ dia: 4, abiertas: {}, fotos: {}, rescatadas: {}, fin: false, visto: true })); sessionStorage.setItem("visto-titulo", "1"); });
const pag = await ctx.newPage(); const err = []; pag.on("pageerror", e => err.push(e.message));
await pag.goto(`http://127.0.0.1:${PUERTO}/`); await pag.waitForTimeout(1500); await pag.click("#splash"); await pag.waitForTimeout(2500);
await pag.evaluate(() => { porDia[4].forEach(i => est.rescatadas[i] = true); est.piezas[4] = true; guarda(); pintaAbajo(); });
for (const [k, t] of [0, 300, 700].entries()) { await pag.waitForTimeout(t); await pag.screenshot({ path: sal.replace(/\.png$/, `-${k}.png`) }); }
if (process.env.FINAL) { await pag.evaluate(() => $("#btnPremio").click()); await pag.waitForTimeout(9000); await pag.screenshot({ path: sal.replace(/\.png$/, "-final.png") }); }
console.log(err.length ? "ERRORES: " + err : "sin errores"); await nav.close(); srv.kill();
